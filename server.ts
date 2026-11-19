import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Modality, type LiveServerMessage } from '@google/genai';
import {
  buildSystemInstruction,
  DEREN_CUSTOM_VOCABULARY,
  resolveLanguageProfile,
} from './api/_lib/celestePrompt.js';
import { getGeminiApiKey, MISSING_KEY_MESSAGE } from './api/_lib/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const resolvedApiKey = getGeminiApiKey();

const ai = new GoogleGenAI({
  apiKey: resolvedApiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const liveAiBeta = new GoogleGenAI({
  apiKey: resolvedApiKey,
  httpOptions: {
    apiVersion: 'v1beta',
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const liveAiAlpha = new GoogleGenAI({
  apiKey: resolvedApiKey,
  httpOptions: {
    apiVersion: 'v1alpha',
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.json({
      ok: true,
      hasApiKey: Boolean(getGeminiApiKey()),
      liveProxy: true,
    });
  });

  app.post('/api/live-token', async (req, res) => {
    if (!getGeminiApiKey()) {
      res.status(500).json({ error: MISSING_KEY_MESSAGE });
      return;
    }

    try {
      const language =
        typeof req.body?.language === 'string' ? req.body.language : 'English';
      const langProfile = resolveLanguageProfile(language);
      const expireTime = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      const newSessionExpireTime = new Date(Date.now() + 2 * 60 * 1000).toISOString();

      const createToken = (useRichTranscription: boolean) =>
        liveAiAlpha.authTokens.create({
          config: {
            uses: 1,
            expireTime,
            newSessionExpireTime,
            liveConnectConstraints: {
              model: 'gemini-3.8-live',
              config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: {
                      voiceName: 'Zephyr',
                    },
                  },
                },
                inputAudioTranscription: useRichTranscription
                  ? {
                      languageCodes: langProfile.bcp47,
                      customVocabulary: DEREN_CUSTOM_VOCABULARY,
                    }
                  : {},
                outputAudioTranscription: useRichTranscription
                  ? {
                      languageCodes: langProfile.bcp47,
                    }
                  : {},
                systemInstruction: buildSystemInstruction(language),
              },
            },
          },
        });

      let token;
      try {
        token = await createToken(true);
      } catch {
        token = await createToken(false);
      }

      if (!token.name) {
        throw new Error('Failed to mint ephemeral Live API token.');
      }

      res.json({
        token: token.name,
        model: 'models/gemini-3.8-live',
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to create Live API session token.';
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/chat', async (req, res) => {
    const { message, language, history } = req.body as {
      message?: string;
      language?: string;
      history?: Array<{ role: 'user' | 'model'; text: string }>;
    };

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'A message is required.' });
      return;
    }

    if (!getGeminiApiKey()) {
      res.status(500).json({ error: MISSING_KEY_MESSAGE });
      return;
    }

    try {
      const contents = [
        ...(Array.isArray(history)
          ? history.slice(-10).map((turn) => ({
              role: turn.role,
              parts: [{ text: turn.text }],
            }))
          : []),
        { role: 'user' as const, parts: [{ text: message }] },
      ];

      let lastErr: unknown;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents,
            config: {
              systemInstruction: buildSystemInstruction(language),
            },
          });
          res.json({ reply: response.text ?? '' });
          return;
        } catch (err) {
          lastErr = err;
          const text = err instanceof Error ? err.message : '';
          const transient = text.includes('503') || text.includes('429') || text.includes('UNAVAILABLE');
          if (!transient || attempt === 2) break;
          await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
        }
      }

      const msg =
        lastErr instanceof Error ? lastErr.message : 'Unable to generate response.';
      res.status(500).json({ error: msg });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate response.';
      res.status(500).json({ error: msg });
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/live' });

  wss.on('connection', async (clientWs: WebSocket, req) => {
    const reqUrl = new URL(req.url || '/live', `http://${req.headers.host || 'localhost'}`);
    const preferredLang = reqUrl.searchParams.get('lang') || 'English';

    if (!getGeminiApiKey()) {
      clientWs.send(
        JSON.stringify({
          type: 'error',
          message: MISSING_KEY_MESSAGE,
        })
      );
      clientWs.close();
      return;
    }

    let session: Awaited<ReturnType<typeof liveAiBeta.live.connect>> | null = null;
    let closed = false;
    const pendingMessages: Array<{ type?: string; audio?: string; text?: string }> = [];

    const safeSend = (payload: unknown) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    const forwardToSession = (msg: { type?: string; audio?: string; text?: string }) => {
      if (!session || closed) return;
      if (msg.type === 'audio' && msg.audio) {
        session.sendRealtimeInput({
          audio: {
            data: msg.audio,
            mimeType: 'audio/pcm;rate=16000',
          },
        });
      } else if (msg.type === 'text' && msg.text) {
        session.sendRealtimeInput({
          text: msg.text,
        });
      }
    };

    clientWs.on('message', (raw) => {
      if (closed) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          audio?: string;
          text?: string;
        };
        if (!session) {
          if (pendingMessages.length < 25) {
            pendingMessages.push(msg);
          }
          return;
        }
        forwardToSession(msg);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Invalid client message.';
        safeSend({ type: 'error', message: msg });
      }
    });

    const langProfile = resolveLanguageProfile(preferredLang);

    const connectWithClient = async (
      client: GoogleGenAI,
      useRichTranscription: boolean
    ) => {
      let opened = false;
      return await client.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: 'Zephyr',
              },
            },
          },
          inputAudioTranscription: useRichTranscription
            ? {
                languageCodes: langProfile.bcp47,
                customVocabulary: DEREN_CUSTOM_VOCABULARY,
              }
            : {},
          outputAudioTranscription: useRichTranscription
            ? {
                languageCodes: langProfile.bcp47,
              }
            : {},
          systemInstruction: buildSystemInstruction(preferredLang),
        },
        callbacks: {
          onopen: () => {
            opened = true;
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription) {
              if (content.inputTranscription.text || content.inputTranscription.finished) {
                safeSend({
                  type: 'inputTranscript',
                  text: content.inputTranscription.text ?? '',
                  finished: Boolean(content.inputTranscription.finished),
                });
              }
            }
            if (content?.outputTranscription) {
              if (content.outputTranscription.text || content.outputTranscription.finished) {
                safeSend({
                  type: 'outputTranscript',
                  text: content.outputTranscription.text ?? '',
                  finished: Boolean(content.outputTranscription.finished),
                });
              }
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend({
                  type: 'audio',
                  audio: part.inlineData.data,
                });
              }
            }
            if (content?.interrupted) {
              safeSend({ type: 'interrupted' });
            }
            if (content?.turnComplete) {
              safeSend({ type: 'turnComplete' });
            }
          },
          onerror: (err: unknown) => {
            if (!opened) return;
            const msg = err instanceof Error ? err.message : 'Live session encountered an error.';
            safeSend({ type: 'error', message: msg });
          },
          onclose: () => {
            if (!opened) return;
            if (!closed) {
              closed = true;
              safeSend({ type: 'closed' });
            }
          },
        },
      });
    };

    try {
      try {
        session = await connectWithClient(liveAiBeta, true);
      } catch (richErr) {
        console.warn('v1beta rich transcription failed, retrying minimal/v1alpha:', richErr);
        try {
          session = await connectWithClient(liveAiBeta, false);
        } catch (betaErr) {
          console.warn('v1beta live connect failed, retrying with v1alpha:', betaErr);
          session = await connectWithClient(liveAiAlpha, false);
        }
      }

      if (closed) {
        session.close();
        return;
      }

      safeSend({ type: 'ready' });
      while (pendingMessages.length > 0) {
        const queued = pendingMessages.shift();
        if (queued) forwardToSession(queued);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to connect to Gemini Live API.';
      console.error('Live API connection error:', err);
      safeSend({ type: 'error', message: msg });
      clientWs.close();
      return;
    }

    clientWs.on('close', () => {
      closed = true;
      if (session) {
        try {
          session.close();
        } catch {
          // ignore already closed session
        }
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
