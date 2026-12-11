import { getGeminiApiKey } from '../../api/_lib/env.js';

export const handler = async () => {
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store, max-age=0',
    },
    body: JSON.stringify({
      ok: true,
      hasApiKey: Boolean(getGeminiApiKey()),
      liveProxy: false,
    }),
  };
};
