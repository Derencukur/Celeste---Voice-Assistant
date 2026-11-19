export function getGeminiApiKey(): string | undefined {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.GOOGLE_GEMINI_API_KEY,
    process.env.API_KEY,
  ];
  for (const raw of candidates) {
    if (typeof raw === 'string') {
      const cleaned = raw.trim().replace(/^["']|["']$/g, '');
      if (cleaned) return cleaned;
    }
  }
  return undefined;
}

export const MISSING_KEY_MESSAGE =
  'Gemini API key is not configured on the server. Add GEMINI_API_KEY in your hosting Environment Variables (e.g., Vercel Project Settings → Environment Variables) and redeploy.';
