import { describe, it, expect, vi } from 'vitest';
import { handleAiRequest, type AiDeps } from './handler.js';
import { makeGemini, UpstreamError } from './gemini.js';

const validBody = { task: 'explorer-article', params: { country: 'Japan' } };

function deps(overrides: Partial<AiDeps> = {}): AiDeps {
  return {
    verifyUser: vi.fn(async () => ({ id: 'u1', isAnonymous: false })),
    consumeQuota: vi.fn(async () => true),
    generate: vi.fn(async () => ({ title: 'Japan!' })),
    ...overrides,
  };
}

describe('handleAiRequest', () => {
  it('405 for GET', async () => {
    const res = await handleAiRequest({ method: 'GET', authorization: 'Bearer t', body: validBody }, deps());
    expect(res.status).toBe(405);
    expect(res.body.error?.code).toBe('method');
  });

  it('401 without bearer token', async () => {
    const d = deps();
    const res = await handleAiRequest({ method: 'POST', body: validBody }, d);
    expect(res.status).toBe(401);
    expect(res.body.error?.code).toBe('auth');
    expect(d.verifyUser).not.toHaveBeenCalled();
  });

  it('401 when verifyUser returns null', async () => {
    const res = await handleAiRequest({ method: 'POST', authorization: 'Bearer bad', body: validBody }, deps({ verifyUser: vi.fn(async () => null) }));
    expect(res.status).toBe(401);
  });

  it('passes the raw token to verifyUser', async () => {
    const d = deps();
    await handleAiRequest({ method: 'POST', authorization: 'Bearer abc.def', body: validBody }, d);
    expect(d.verifyUser).toHaveBeenCalledWith('abc.def');
  });

  it('400 for unknown task and does not consume quota', async () => {
    const d = deps();
    const res = await handleAiRequest({ method: 'POST', authorization: 'Bearer t', body: { task: 'free-prompt', params: {} } }, d);
    expect(res.status).toBe(400);
    expect(res.body.error?.code).toBe('invalid');
    expect(d.consumeQuota).not.toHaveBeenCalled();
  });

  it('400 for invalid params and does not consume quota', async () => {
    const d = deps();
    const res = await handleAiRequest({ method: 'POST', authorization: 'Bearer t', body: { task: 'explorer-article', params: {} } }, d);
    expect(res.status).toBe(400);
    expect(d.consumeQuota).not.toHaveBeenCalled();
  });

  it('429 when quota exhausted and does not call gemini', async () => {
    const d = deps({ consumeQuota: vi.fn(async () => false) });
    const res = await handleAiRequest({ method: 'POST', authorization: 'Bearer t', body: validBody }, d);
    expect(res.status).toBe(429);
    expect(res.body.error?.code).toBe('quota');
    expect(d.generate).not.toHaveBeenCalled();
  });

  it('502 (not quota) when the quota check itself fails', async () => {
    const res = await handleAiRequest({ method: 'POST', authorization: 'Bearer t', body: validBody }, deps({ consumeQuota: vi.fn(async () => { throw new Error('db down'); }) }));
    expect(res.status).toBe(502);
    expect(res.body.error?.code).toBe('upstream');
  });

  it('502 when generate throws UpstreamError', async () => {
    const res = await handleAiRequest({ method: 'POST', authorization: 'Bearer t', body: validBody }, deps({ generate: vi.fn(async () => { throw new UpstreamError('boom'); }) }));
    expect(res.status).toBe(502);
    expect(res.body.error?.code).toBe('upstream');
    expect(res.body.error?.message).not.toContain('boom');
  });

  it('200 with data on success', async () => {
    const res = await handleAiRequest({ method: 'POST', authorization: 'Bearer t', body: validBody }, deps());
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual({ title: 'Japan!' });
  });
});

function fakeFetch(status: number, payload: unknown) {
  return vi.fn(async () => new Response(JSON.stringify(payload), { status, headers: { 'content-type': 'application/json' } }));
}
const req = { contents: [{ role: 'user' as const, parts: [{ text: 'hi' }] }], generationConfig: { responseMimeType: 'application/json' as const, responseSchema: {} } };

describe('makeGemini', () => {
  it('parses the JSON text of the first candidate', async () => {
    const gen = makeGemini({ apiKey: 'k', model: 'm', fetchImpl: fakeFetch(200, { candidates: [{ content: { parts: [{ text: '{"a":1}' }] } }] }) });
    await expect(gen(req)).resolves.toEqual({ a: 1 });
  });

  it('throws UpstreamError on malformed JSON text', async () => {
    const gen = makeGemini({ apiKey: 'k', model: 'm', fetchImpl: fakeFetch(200, { candidates: [{ content: { parts: [{ text: 'not json' }] } }] }) });
    await expect(gen(req)).rejects.toBeInstanceOf(UpstreamError);
  });

  it('throws UpstreamError on empty candidates', async () => {
    const gen = makeGemini({ apiKey: 'k', model: 'm', fetchImpl: fakeFetch(200, { candidates: [] }) });
    await expect(gen(req)).rejects.toBeInstanceOf(UpstreamError);
  });

  it('throws UpstreamError on non-200', async () => {
    const gen = makeGemini({ apiKey: 'k', model: 'm', fetchImpl: fakeFetch(403, { error: { message: 'denied' } }) });
    await expect(gen(req)).rejects.toBeInstanceOf(UpstreamError);
  });

  it('throws UpstreamError when fetch itself fails', async () => {
    const gen = makeGemini({ apiKey: 'k', model: 'm', fetchImpl: vi.fn(async () => { throw new TypeError('network'); }) });
    await expect(gen(req)).rejects.toBeInstanceOf(UpstreamError);
  });

  it('sends key in x-goog-api-key header, not URL', async () => {
    const f = fakeFetch(200, { candidates: [{ content: { parts: [{ text: '{}' }] } }] });
    await makeGemini({ apiKey: 'secret-key', model: 'gemini-x', fetchImpl: f })(req);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/models/gemini-x:generateContent');
    expect(url).not.toContain('secret-key');
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('secret-key');
    expect(JSON.parse(init.body as string)).toEqual(req);
  });
});
