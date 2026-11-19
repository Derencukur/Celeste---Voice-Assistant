import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI } from '@google/genai';
import { buildSystemInstruction } from './_lib/celestePrompt.js';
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
    const message = body.message;
    const language = typeof body.language === 'string' ? body.language : undefined;
    const history = Array.isArray(body.history)
      ? (body.history as Array<{ role: 'user' | 'model'; text: string }>)
      : [];

    if (!message || typeof message !== 'string') {
      sendJson(res, 400, { error: 'A message is required.' });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents = [
      ...history.slice(-10).map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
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
        sendJson(res, 200, { reply: response.text ?? '' });
        return;
      } catch (err) {
        lastErr = err;
        const text = err instanceof Error ? err.message : '';
        const transient =
          text.includes('503') || text.includes('429') || text.includes('UNAVAILABLE');
        if (!transient || attempt === 2) break;
        await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
      }
    }

    const msg =
      lastErr instanceof Error ? lastErr.message : 'Unable to generate response.';
    sendJson(res, 500, { error: msg });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to process request.';
    sendJson(res, 500, { error: msg });
  }
}
