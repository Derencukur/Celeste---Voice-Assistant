import type { IncomingMessage, ServerResponse } from 'http';
import { getGeminiApiKey } from './_lib/env.js';

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  const payload = {
    ok: true,
    hasApiKey: Boolean(getGeminiApiKey()),
    liveProxy: false,
  };

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.end(JSON.stringify(payload));
}
