import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneOff, Send, Volume2 } from 'lucide-react';
import { DEREN_PROFILE, SUPPORTED_LANGUAGES, type LanguageOption } from '../data/derenProfile';
import {
  computeRmsLevel,
  downsampleBuffer,
  float32ToPcm16Base64,
  pcm16Base64ToFloat32,
} from '../lib/audio';
import { VoiceOrbVisualizer, type VoiceStatus } from './VoiceOrbVisualizer';

interface TranscriptEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  streaming?: boolean;
}

interface VoiceConciergePanelProps {
  triggerStartSignal: number;
}

const MAX_RECONNECT_ATTEMPTS = 3;

function cleanTranscriptChunk(raw: string): string {
  return raw
    .replace(/<\s*(?:noise|silence|inaudible|crosstalk)\s*>/gi, '')
    .replace(/\[\s*(?:noise|silence|inaudible|music)\s*\]/gi, '');
}

function joinTranscriptChunks(existing: string, incoming: string): string {
  if (!incoming) return existing;
  if (!existing) return incoming.trimStart();
  const needsSentenceSpace =
    /[.!?…]$/.test(existing) && /^[A-Za-zÀ-ÖØ-öø-ÿÇĞİÖŞÜçğıöşü]/.test(incoming);
  return needsSentenceSpace ? `${existing} ${incoming}` : `${existing}${incoming}`;
}

async function readJsonSafe<T>(res: Response): Promise<T | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const VoiceConciergePanel: React.FC<VoiceConciergePanelProps> = ({
  triggerStartSignal,
}) => {
  const [selectedLang, setSelectedLang] = useState<LanguageOption>(SUPPORTED_LANGUAGES[0]);
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [inputLevel, setInputLevel] = useState(0);
  const [outputLevel, setOutputLevel] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [isSendingText, setIsSendingText] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([
    {
      id: 'welcome-initial',
      role: 'assistant',
      text: SUPPORTED_LANGUAGES[0].welcomeLine,
    },
  ]);

  // Refs for callbacks & audio lifecycle (prevents stale closures in onaudioprocess / ws handlers)
  const wsRef = useRef<WebSocket | null>(null);
  const connectionModeRef = useRef<'proxy' | 'direct'>('proxy');
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const mutedRef = useRef<boolean>(false);
  const activeSessionRef = useRef<boolean>(false);
  const sessionReadyRef = useRef<boolean>(false);
  const userRequestedStopRef = useRef<boolean>(false);
  const reconnectAttemptsRef = useRef<number>(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasGreetedRef = useRef<boolean>(false);
  const selectedLangRef = useRef<LanguageOption>(selectedLang);
  const animFrameRef = useRef<number | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const activeUserBubbleIdRef = useRef<string | null>(null);
  const activeAssistantBubbleIdRef = useRef<string | null>(null);

  useEffect(() => {
    selectedLangRef.current = selectedLang;
  }, [selectedLang]);

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [transcript]);

  const appendOrUpdateTranscript = useCallback(
    (role: 'user' | 'assistant', rawChunk: string, isFinal: boolean) => {
      const chunk = cleanTranscriptChunk(rawChunk);
      const targetIdRef =
        role === 'user' ? activeUserBubbleIdRef : activeAssistantBubbleIdRef;

      setTranscript((prev) => {
        const currentId = targetIdRef.current;
        if (currentId) {
          const idx = prev.findIndex((item) => item.id === currentId);
          if (idx !== -1) {
            const target = prev[idx];
            const merged = joinTranscriptChunks(target.text, chunk);
            const next = [...prev];
            next[idx] = {
              ...target,
              text: merged,
              streaming: !isFinal,
            };
            if (isFinal) {
              targetIdRef.current = null;
            }
            return next;
          }
          targetIdRef.current = null;
        }

        if (!chunk.trim()) {
          return prev;
        }

        const newId = `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        if (!isFinal) {
          targetIdRef.current = newId;
        }

        return [
          ...prev,
          {
            id: newId,
            role,
            text: chunk.trimStart(),
            streaming: !isFinal,
          },
        ];
      });
    },
    []
  );

  const finalizeStreamingEntries = useCallback(() => {
    activeUserBubbleIdRef.current = null;
    activeAssistantBubbleIdRef.current = null;
    setTranscript((prev) =>
      prev.map((item) => (item.streaming ? { ...item, streaming: false } : item))
    );
  }, []);

  const stopPlaybackQueue = useCallback(() => {
    for (const source of activeSourcesRef.current) {
      try {
        source.stop();
      } catch {
        // already stopped
      }
    }
    activeSourcesRef.current.clear();
    if (outputAudioCtxRef.current) {
      nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    setOutputLevel(0);
  }, []);

  const cleanupSession = useCallback(
    (nextStatus: VoiceStatus = 'idle') => {
      userRequestedStopRef.current = true;
      activeSessionRef.current = false;
      sessionReadyRef.current = false;

      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }

      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }

      if (processorRef.current) {
        try {
          processorRef.current.onaudioprocess = null;
          processorRef.current.disconnect();
        } catch {
          // ignore
        }
        processorRef.current = null;
      }

      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }

      if (inputAudioCtxRef.current) {
        inputAudioCtxRef.current.close().catch(() => {});
        inputAudioCtxRef.current = null;
      }

      stopPlaybackQueue();

      if (outputAudioCtxRef.current) {
        outputAudioCtxRef.current.close().catch(() => {});
        outputAudioCtxRef.current = null;
      }
      outputAnalyserRef.current = null;

      if (wsRef.current) {
        try {
          wsRef.current.onclose = null;
          wsRef.current.onerror = null;
          wsRef.current.close();
        } catch {
          // ignore
        }
        wsRef.current = null;
      }

      finalizeStreamingEntries();
      setInputLevel(0);
      setOutputLevel(0);
      setIsMuted(false);
      mutedRef.current = false;
      setStatus(nextStatus);
    },
    [finalizeStreamingEntries, stopPlaybackQueue]
  );

  useEffect(() => {
    return () => {
      cleanupSession('idle');
    };
  }, [cleanupSession]);

  const scheduleOutputAudio = useCallback(
    (base64Pcm: string) => {
      const ctx = outputAudioCtxRef.current;
      if (!ctx) return;

      const float32 = pcm16Base64ToFloat32(base64Pcm);
      if (float32.length === 0) return;

      const buffer = ctx.createBuffer(1, float32.length, 24000);
      buffer.getChannelData(0).set(float32);

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      if (outputAnalyserRef.current) {
        source.connect(outputAnalyserRef.current);
      } else {
        source.connect(ctx.destination);
      }

      const startAt = Math.max(ctx.currentTime, nextStartTimeRef.current);
      source.start(startAt);
      nextStartTimeRef.current = startAt + buffer.duration;

      activeSourcesRef.current.add(source);
      if (activeSessionRef.current) {
        setStatus('speaking');
      }

      source.onended = () => {
        activeSourcesRef.current.delete(source);
        if (activeSourcesRef.current.size === 0 && activeSessionRef.current) {
          setStatus(mutedRef.current ? 'muted' : 'listening');
          setOutputLevel(0);
        }
      };
    },
    []
  );

  const sendLiveText = useCallback((text: string) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    if (connectionModeRef.current === 'direct') {
      ws.send(JSON.stringify({ realtimeInput: { text } }));
    } else {
      ws.send(JSON.stringify({ type: 'text', text }));
    }
  }, []);

  const sendLiveAudio = useCallback((base64Audio: string) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    if (connectionModeRef.current === 'direct') {
      ws.send(
        JSON.stringify({
          realtimeInput: {
            audio: {
              data: base64Audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          },
        })
      );
    } else {
      ws.send(JSON.stringify({ type: 'audio', audio: base64Audio }));
    }
  }, []);

  const openLiveSocket = useCallback(async () => {
    if (userRequestedStopRef.current) return;

    if (wsRef.current) {
      try {
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }

    sessionReadyRef.current = false;

    const scheduleReconnect = (reason: string) => {
      if (userRequestedStopRef.current) return;
      if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
        setErrorMessage(reason);
        cleanupSession('error');
        return;
      }
      reconnectAttemptsRef.current += 1;
      const delayMs = 700 * Math.pow(2, reconnectAttemptsRef.current - 1);
      setStatus('reconnecting');
      reconnectTimerRef.current = setTimeout(() => {
        if (!userRequestedStopRef.current) {
          void openLiveSocket();
        }
      }, delayMs);
    };

    try {
      let useProxy = false;
      try {
        const healthRes = await fetch(`/api/health?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (healthRes.ok) {
          const health = await readJsonSafe<{
            liveProxy?: boolean;
            hasApiKey?: boolean;
          }>(healthRes);
          if (health && health.hasApiKey === false) {
            setErrorMessage(
              'Gemini API key is not configured on the server. Add GEMINI_API_KEY in your hosting Environment Variables (Vercel or Netlify) and redeploy.'
            );
            cleanupSession('error');
            return;
          }
          useProxy = Boolean(health?.liveProxy);
        }
      } catch {
        useProxy = false;
      }

      if (userRequestedStopRef.current) return;

      let wsUrl: string;
      let directModel = 'models/gemini-3.8-live';

      if (useProxy) {
        connectionModeRef.current = 'proxy';
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        wsUrl = `${protocol}//${window.location.host}/live?lang=${encodeURIComponent(
          selectedLangRef.current.label
        )}`;
      } else {
        connectionModeRef.current = 'direct';
        const tokenRes = await fetch('/api/live-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language: selectedLangRef.current.label }),
        });
        const tokenData = await readJsonSafe<{
          token?: string;
          model?: string;
          error?: string;
        }>(tokenRes);
        if (!tokenData) {
          throw new Error(
            'Voice backend (/api/live-token) is unavailable on static hosting. Deploy via Netlify or Vercel with GEMINI_API_KEY configured.'
          );
        }
        if (!tokenRes.ok || !tokenData.token) {
          throw new Error(tokenData.error || 'Could not initialize voice session.');
        }
        directModel = tokenData.model || directModel;
        wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(
          tokenData.token
        )}`;
      }

      if (userRequestedStopRef.current) return;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      let socketHadError = false;
      let lastErrorText: string | null = null;

      ws.onopen = () => {
        if (connectionModeRef.current === 'direct') {
          ws.send(JSON.stringify({ setup: { model: directModel } }));
        }
      };

      ws.onmessage = async (event) => {
        try {
          const rawText =
            event.data instanceof Blob
              ? await event.data.text()
              : typeof event.data === 'string'
                ? event.data
                : '';
          if (!rawText) return;

          const msg = JSON.parse(rawText) as {
            type?: string;
            audio?: string;
            text?: string;
            finished?: boolean;
            message?: string;
            setupComplete?: unknown;
            serverContent?: {
              inputTranscription?: { text?: string; finished?: boolean };
              outputTranscription?: { text?: string; finished?: boolean };
              modelTurn?: {
                parts?: Array<{ inlineData?: { data?: string } }>;
              };
              interrupted?: boolean;
              turnComplete?: boolean;
            };
          };

          if (connectionModeRef.current === 'direct') {
            if (msg.setupComplete) {
              reconnectAttemptsRef.current = 0;
              sessionReadyRef.current = true;
              setErrorMessage(null);
              setStatus(mutedRef.current ? 'muted' : 'listening');

              if (!hasGreetedRef.current) {
                hasGreetedRef.current = true;
                sendLiveText(selectedLangRef.current.greetingCue);
              }
              return;
            }

            const sc = msg.serverContent;
            if (!sc) return;

            if (sc.inputTranscription && (sc.inputTranscription.text || sc.inputTranscription.finished)) {
              appendOrUpdateTranscript(
                'user',
                sc.inputTranscription.text ?? '',
                Boolean(sc.inputTranscription.finished)
              );
            }
            if (sc.outputTranscription && (sc.outputTranscription.text || sc.outputTranscription.finished)) {
              appendOrUpdateTranscript(
                'assistant',
                sc.outputTranscription.text ?? '',
                Boolean(sc.outputTranscription.finished)
              );
            }
            for (const part of sc.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                scheduleOutputAudio(part.inlineData.data);
              }
            }
            if (sc.interrupted) {
              stopPlaybackQueue();
              finalizeStreamingEntries();
              if (activeSessionRef.current) {
                setStatus(mutedRef.current ? 'muted' : 'listening');
              }
            }
            if (sc.turnComplete) {
              finalizeStreamingEntries();
            }
            return;
          }

          // Proxy mode (/live on Express server)
          if (msg.type === 'ready') {
            reconnectAttemptsRef.current = 0;
            sessionReadyRef.current = true;
            setErrorMessage(null);
            setStatus(mutedRef.current ? 'muted' : 'listening');

            if (!hasGreetedRef.current) {
              hasGreetedRef.current = true;
              sendLiveText(selectedLangRef.current.greetingCue);
            }
          } else if (msg.type === 'audio' && msg.audio) {
            scheduleOutputAudio(msg.audio);
          } else if (msg.type === 'inputTranscript') {
            appendOrUpdateTranscript('user', msg.text ?? '', Boolean(msg.finished));
          } else if (msg.type === 'outputTranscript') {
            appendOrUpdateTranscript('assistant', msg.text ?? '', Boolean(msg.finished));
          } else if (msg.type === 'interrupted') {
            stopPlaybackQueue();
            finalizeStreamingEntries();
            if (activeSessionRef.current) {
              setStatus(mutedRef.current ? 'muted' : 'listening');
            }
          } else if (msg.type === 'turnComplete') {
            finalizeStreamingEntries();
          } else if (msg.type === 'error') {
            socketHadError = true;
            lastErrorText = msg.message || 'Voice session error.';
          } else if (msg.type === 'closed') {
            if (!userRequestedStopRef.current) {
              scheduleReconnect(lastErrorText || 'Live voice session closed.');
            }
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onerror = () => {
        socketHadError = true;
        lastErrorText = lastErrorText || 'Unable to reach the live voice server.';
      };

      ws.onclose = () => {
        if (userRequestedStopRef.current) return;
        scheduleReconnect(
          socketHadError && lastErrorText
            ? lastErrorText
            : 'Live voice connection dropped. Please try starting voice again.'
        );
      };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to connect to live voice.';
      scheduleReconnect(msg);
    }
  }, [
    appendOrUpdateTranscript,
    cleanupSession,
    finalizeStreamingEntries,
    scheduleOutputAudio,
    sendLiveText,
    stopPlaybackQueue,
  ]);

  const startVoiceSession = useCallback(async () => {
    if (activeSessionRef.current || status === 'connecting' || status === 'reconnecting') {
      return;
    }

    userRequestedStopRef.current = false;
    reconnectAttemptsRef.current = 0;
    hasGreetedRef.current = false;
    setErrorMessage(null);
    setStatus('connecting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      await inputCtx.resume();
      await outputCtx.resume();

      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const analyser = outputCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(outputCtx.destination);
      outputAnalyserRef.current = analyser;

      activeSessionRef.current = true;

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const monitorOutput = () => {
        if (!activeSessionRef.current) return;
        if (activeSourcesRef.current.size > 0 && outputAnalyserRef.current) {
          outputAnalyserRef.current.getByteTimeDomainData(freqData);
          let sum = 0;
          for (let i = 0; i < freqData.length; i++) {
            const v = (freqData[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.min(1, Math.sqrt(sum / freqData.length) * 3.5);
          setOutputLevel(rms);
        }
        animFrameRef.current = requestAnimationFrame(monitorOutput);
      };
      animFrameRef.current = requestAnimationFrame(monitorOutput);

      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(2048, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (event) => {
        if (
          !activeSessionRef.current ||
          !sessionReadyRef.current ||
          wsRef.current?.readyState !== WebSocket.OPEN
        ) {
          return;
        }
        if (mutedRef.current) {
          setInputLevel(0);
          return;
        }
        const channelData = event.inputBuffer.getChannelData(0);
        const rms = computeRmsLevel(channelData);
        setInputLevel(rms);
        const resampled = downsampleBuffer(channelData, inputCtx.sampleRate, 16000);
        const base64 = float32ToPcm16Base64(resampled);
        sendLiveAudio(base64);
      };

      const zeroGain = inputCtx.createGain();
      zeroGain.gain.value = 0;
      source.connect(processor);
      processor.connect(zeroGain);
      zeroGain.connect(inputCtx.destination);

      await openLiveSocket();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.name === 'NotAllowedError'
            ? 'Microphone permission was declined. You can still type questions below.'
            : err.message
          : 'Could not access microphone.';
      setErrorMessage(msg);
      cleanupSession('error');
    }
  }, [cleanupSession, openLiveSocket, sendLiveAudio, status]);

  const lastHandledSignalRef = useRef<number>(0);

  useEffect(() => {
    if (
      triggerStartSignal > 0 &&
      triggerStartSignal !== lastHandledSignalRef.current
    ) {
      lastHandledSignalRef.current = triggerStartSignal;
      if (status === 'idle' || status === 'error') {
        void startVoiceSession();
      }
    }
  }, [triggerStartSignal, startVoiceSession, status]);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    mutedRef.current = next;
    if (activeSessionRef.current && activeSourcesRef.current.size === 0) {
      setStatus(next ? 'muted' : 'listening');
    }
  };

  const handleLanguageSelect = (lang: LanguageOption) => {
    const isSameLang = lang.code === selectedLangRef.current.code;
    setSelectedLang(lang);
    selectedLangRef.current = lang;

    if (activeSessionRef.current && !isSameLang) {
      stopPlaybackQueue();
      finalizeStreamingEntries();
      hasGreetedRef.current = false;
      reconnectAttemptsRef.current = 0;
      userRequestedStopRef.current = false;
      setStatus('reconnecting');
      void openLiveSocket();
      return;
    }

    if (
      activeSessionRef.current &&
      sessionReadyRef.current &&
      wsRef.current?.readyState === WebSocket.OPEN
    ) {
      finalizeStreamingEntries();
      sendLiveText(lang.switchDirective);
    } else if (!activeSessionRef.current) {
      setTranscript((prev) => {
        if (prev.length === 1 && prev[0].id.startsWith('welcome')) {
          return [
            {
              id: `welcome-${lang.code}`,
              role: 'assistant',
              text: lang.welcomeLine,
            },
          ];
        }
        const last = prev[prev.length - 1];
        if (last && last.id.startsWith('welcome')) {
          return [
            ...prev.slice(0, -1),
            {
              id: `welcome-${lang.code}-${Date.now()}`,
              role: 'assistant',
              text: lang.welcomeLine,
            },
          ];
        }
        return [
          ...prev,
          {
            id: `welcome-${lang.code}-${Date.now()}`,
            role: 'assistant',
            text: lang.welcomeLine,
          },
        ];
      });
    }
  };

  const sendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isSendingText) return;

    setErrorMessage(null);
    setTextInput('');

    if (
      activeSessionRef.current &&
      sessionReadyRef.current &&
      wsRef.current?.readyState === WebSocket.OPEN
    ) {
      finalizeStreamingEntries();
      setTranscript((prev) => [
        ...prev,
        { id: `user-${Date.now()}`, role: 'user', text: trimmed },
      ]);
      sendLiveText(trimmed);
      return;
    }

    setIsSendingText(true);
    setTranscript((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, role: 'user', text: trimmed },
    ]);

    try {
      const historyPayload = transcript
        .filter((t) => !t.id.startsWith('welcome'))
        .slice(-8)
        .map((t) => ({
          role: t.role === 'user' ? ('user' as const) : ('model' as const),
          text: t.text,
        }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language: selectedLang.label,
          history: historyPayload,
        }),
      });

      const data = await readJsonSafe<{ reply?: string; error?: string }>(res);
      if (!data) {
        throw new Error(
          'Assistant API (/api/chat) is unavailable on static hosting. Deploy via Netlify or Vercel with GEMINI_API_KEY configured.'
        );
      }
      if (!res.ok) {
        throw new Error(data.error || 'Unable to reach Céleste.');
      }

      setTranscript((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'I could not formulate a response just now.',
        },
      ]);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setIsSendingText(false);
    }
  };

  const isSessionLive =
    status === 'listening' ||
    status === 'speaking' ||
    status === 'muted' ||
    status === 'reconnecting';
  const isConnecting = status === 'connecting';

  return (
    <section
      id="concierge"
      aria-label="Céleste Voice Concierge"
      className="h-full flex flex-col justify-between bg-[#F3EEE5] border border-[#1C1917]/10 rounded-2xl p-6 sm:p-8"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-wide text-[#665F58]">
              {selectedLang.ui.kicker}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1C1917] tracking-tight">
              {selectedLang.ui.heading}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isSessionLive && (
              <button
                type="button"
                onClick={toggleMute}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917] ${
                  isMuted
                    ? 'bg-[#1C1917]/10 border-[#1C1917]/25 text-[#1C1917]'
                    : 'bg-[#FAF7F2] border-[#1C1917]/15 text-[#1C1917] hover:bg-[#FAF7F2]/80'
                }`}
              >
                {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isMuted ? selectedLang.ui.unmute : selectedLang.ui.mute}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (isSessionLive) {
                  cleanupSession('idle');
                } else {
                  void startVoiceSession();
                }
              }}
              disabled={isConnecting}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917] disabled:opacity-60 ${
                isSessionLive
                  ? 'bg-[#8C6D46] text-[#FAF7F2] hover:bg-[#775B39]'
                  : 'bg-[#1C1917] text-[#FAF7F2] hover:bg-[#332E2A]'
              }`}
            >
              {isSessionLive ? (
                <>
                  <PhoneOff className="w-4 h-4" />
                  <span>{selectedLang.ui.endVoice}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>
                    {isConnecting ? selectedLang.ui.connecting : selectedLang.ui.startVoice}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 7-language selector */}
        <div
          role="tablist"
          aria-label="Conversation language"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#FAF7F2] border border-[#1C1917]/10 rounded-xl"
        >
          {SUPPORTED_LANGUAGES.map((lang) => {
            const active = selectedLang.code === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleLanguageSelect(lang)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1C1917] ${
                  active
                    ? 'bg-[#1C1917] text-[#FAF7F2]'
                    : 'text-[#665F58] hover:text-[#1C1917]'
                }`}
              >
                {lang.nativeName}
              </button>
            );
          })}
        </div>

        <VoiceOrbVisualizer
          status={status}
          inputLevel={inputLevel}
          outputLevel={outputLevel}
          assistantName={DEREN_PROFILE.assistantName}
          activeLanguageLabel={selectedLang.nativeName}
          statusLabels={selectedLang.ui.statusText}
        />

        {errorMessage && (
          <div
            role="alert"
            className="px-4 py-3 text-xs text-[#7C2D12] bg-[#FAF7F2] border border-[#7C2D12]/25 rounded-lg"
          >
            {errorMessage}
          </div>
        )}
      </div>

      {/* Live Transcript */}
      <div className="my-5 flex-1 min-h-[210px] max-h-[270px] overflow-y-auto pr-1 space-y-3 border-y border-[#1C1917]/10 py-4">
        {transcript.map((item) => (
          <div
            key={item.id}
            className={`flex flex-col ${
              item.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <span className="text-[11px] text-[#665F58] mb-1">
              {item.role === 'user'
                ? selectedLang.ui.youLabel
                : DEREN_PROFILE.assistantName}
            </span>
            <p
              className={`max-w-[90%] text-sm leading-relaxed px-4 py-2.5 rounded-xl ${
                item.role === 'user'
                  ? 'bg-[#1C1917] text-[#FAF7F2]'
                  : 'bg-[#FAF7F2] text-[#1C1917] border border-[#1C1917]/10'
              }`}
            >
              {item.text}
            </p>
          </div>
        ))}
        {isSendingText && (
          <div className="flex flex-col items-start">
            <span className="text-[11px] text-[#665F58] mb-1">
              {DEREN_PROFILE.assistantName}
            </span>
            <p className="text-sm text-[#665F58] bg-[#FAF7F2] border border-[#1C1917]/10 px-4 py-2.5 rounded-xl">
              {selectedLang.ui.composingReply}
            </p>
          </div>
        )}
        <div ref={transcriptEndRef} />
      </div>

      {/* Quick Starters & Text Input */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {selectedLang.starters.map((starter) => (
            <button
              key={starter}
              type="button"
              onClick={() => void sendQuestion(starter)}
              className="text-left text-xs text-[#1C1917] bg-[#FAF7F2] hover:bg-[#FAF7F2]/70 border border-[#1C1917]/10 rounded-lg px-3.5 py-2.5 transition-colors truncate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
              title={starter}
            >
              {starter}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(textInput);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={
              isSessionLive
                ? selectedLang.ui.inputPlaceholderLive
                : selectedLang.ui.inputPlaceholderIdle
            }
            aria-label={selectedLang.ui.inputPlaceholderIdle}
            className="flex-1 min-w-0 bg-[#FAF7F2] border border-[#1C1917]/15 rounded-lg px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#665F58]/75 focus:outline-none focus:border-[#8C6D46]"
          />
          <button
            type="submit"
            disabled={!textInput.trim() || isSendingText}
            aria-label="Send message"
            className="inline-flex items-center justify-center px-4 py-2.5 min-h-[42px] bg-[#1C1917] text-[#FAF7F2] rounded-lg hover:bg-[#332E2A] transition-colors disabled:opacity-40 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
};
