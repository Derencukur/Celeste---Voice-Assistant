import type { IncomingMessage, ServerResponse } from 'http';

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  const payload = {
    ok: true,
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    liveProxy: false,
  };

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}
