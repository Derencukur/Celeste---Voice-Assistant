import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI, Modality } from '@google/genai';
import {
  buildSystemInstruction,
  DEREN_CUSTOM_VOCABULARY,
  resolveLanguageProfile,
} from './_lib/celestePrompt.js';
import { getGeminiApiKey, MISSING_KEY_MESSAGE } from './_lib/env.js';

type VercelRequest = IncomingMessage & {
  body?: unknown;
  method?: string;
};

function sendJson(res: ServerResponse, code: number, data: unknown) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

async function readJsonBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as Record<string, unknown>;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

export default async function handler(req: VercelRequest, res: ServerResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    sendJson(res, 500, { error: MISSING_KEY_MESSAGE });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const language = typeof body.language === 'string' ? body.language : 'English';
    const langProfile = resolveLanguageProfile(language);

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        apiVersion: 'v1alpha',
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const expireTime = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const newSessionExpireTime = new Date(Date.now() + 2 * 60 * 1000).toISOString();

    const createToken = (useRichTranscription: boolean) =>
      ai.authTokens.create({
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

    sendJson(res, 200, {
      token: token.name,
      model: 'models/gemini-3.8-live',
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'Unable to create Live API session token.';
    sendJson(res, 500, { error: msg });
  }
}
