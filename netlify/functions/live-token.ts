import { GoogleGenAI, Modality } from '@google/genai';
import {
  buildSystemInstruction,
  DEREN_CUSTOM_VOCABULARY,
  resolveLanguageProfile,
} from '../../api/_lib/celestePrompt.js';
import { getGeminiApiKey } from '../../api/_lib/env.js';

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

    return jsonResponse(200, {
      token: token.name,
      model: 'models/gemini-3.8-live',
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : 'Unable to create Live API session token.';
    return jsonResponse(500, { error: msg });
  }
};
