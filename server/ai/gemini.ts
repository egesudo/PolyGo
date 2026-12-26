import type { GeminiRequest } from './tasks.js';

export class UpstreamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UpstreamError';
  }
}

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/** Returns a function that sends a request to Gemini and resolves with the parsed JSON answer. */
export function makeGemini(opts: { apiKey: string; model: string; fetchImpl?: typeof fetch }): (req: GeminiRequest) => Promise<unknown> {
  const doFetch = opts.fetchImpl ?? fetch;
  return async (req) => {
    let res: Response;
    try {
      res = await doFetch(`${BASE}/${encodeURIComponent(opts.model)}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': opts.apiKey },
        body: JSON.stringify(req),
      });
    } catch (err) {
      throw new UpstreamError(`Gemini request failed: ${(err as Error).message}`);
    }
    if (!res.ok) {
      throw new UpstreamError(`Gemini responded ${res.status}: ${(await res.text().catch(() => '')).slice(0, 300)}`);
    }
    const payload = (await res.json().catch(() => null)) as
      | { candidates?: { content?: { parts?: { text?: string }[] } }[] }
      | null;
    const text = payload?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    if (!text.trim()) throw new UpstreamError('Gemini returned an empty answer');
    try {
      return JSON.parse(text);
    } catch {
      throw new UpstreamError('Gemini returned malformed JSON');
    }
  };
}
