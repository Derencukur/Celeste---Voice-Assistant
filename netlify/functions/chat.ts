import { GoogleGenAI } from '@google/genai';
import { buildSystemInstruction } from '../../api/_lib/celestePrompt.js';
import { getGeminiApiKey, MISSING_KEY_MESSAGE } from '../../api/_lib/env.js';

interface NetlifyEvent {
  httpMethod?: string;
  body?: string | null;
}

function jsonResponse(statusCode: number, data: unknown) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  };
}

export const handler = async (event: NetlifyEvent) => {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed' });
  }

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return jsonResponse(500, {
      error:
        'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Netlify Site configuration → Environment variables and redeploy.',
    });
  }

  try {
    const body = event.body ? (JSON.parse(event.body) as Record<string, unknown>) : {};
    const message = body.message;
    const language = typeof body.language === 'string' ? body.language : undefined;
    const history = Array.isArray(body.history)
      ? (body.history as Array<{ role: 'user' | 'model'; text: string }>)
      : [];

    if (!message || typeof message !== 'string') {
      return jsonResponse(400, { error: 'A message is required.' });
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
        return jsonResponse(200, { reply: response.text ?? '' });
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
      lastErr instanceof Error ? lastErr.message : MISSING_KEY_MESSAGE;
    return jsonResponse(500, { error: msg });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to process request.';
    return jsonResponse(500, { error: msg });
  }
};
