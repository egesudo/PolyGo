import { describe, it, expect, vi, beforeEach } from 'vitest';

const auth = {
  getSession: vi.fn(),
  signInAnonymously: vi.fn(),
};
vi.mock('../supabaseClient', () => ({ supabase: { auth } }));

const { ensureSession, isGuest } = await import('./session');
const { callAi, AiError } = await import('./aiClient');

const session = (isAnonymous = false) => ({ access_token: 'tok', user: { id: 'u1', is_anonymous: isAnonymous } });
const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

beforeEach(() => {
  auth.getSession.mockReset();
  auth.signInAnonymously.mockReset();
});

describe('ensureSession', () => {
  it('returns the existing session without signing in', async () => {
    auth.getSession.mockResolvedValue({ data: { session: session() }, error: null });
    await expect(ensureSession()).resolves.toMatchObject({ access_token: 'tok' });
    expect(auth.signInAnonymously).not.toHaveBeenCalled();
  });

  it('signs in anonymously when there is no session', async () => {
    auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    auth.signInAnonymously.mockResolvedValue({ data: { session: session(true) }, error: null });
    await expect(ensureSession()).resolves.toMatchObject({ user: { is_anonymous: true } });
    expect(auth.signInAnonymously).toHaveBeenCalledOnce();
  });

  it('isGuest is true for no session and anonymous sessions only', () => {
    expect(isGuest(null)).toBe(true);
    expect(isGuest(session(true) as never)).toBe(true);
    expect(isGuest(session(false) as never)).toBe(false);
  });
});

describe('callAi', () => {
  it('sends bearer token and task body, returns data', async () => {
    auth.getSession.mockResolvedValue({ data: { session: session() }, error: null });
    const f = vi.fn(async () => jsonResponse(200, { data: { title: 'Japan' } }));
    await expect(callAi('explorer-article', { country: 'Japan' }, f)).resolves.toEqual({ title: 'Japan' });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/ai');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
    expect(JSON.parse(init.body as string)).toEqual({ task: 'explorer-article', params: { country: 'Japan' } });
  });

  it('maps ensureSession failure to AiError network', async () => {
    auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    auth.signInAnonymously.mockImplementation(async () => { throw new TypeError('Failed to fetch'); });
    const f = vi.fn();
    await expect(callAi('explorer-article', { country: 'Japan' }, f)).rejects.toMatchObject({ code: 'network' });
    expect(f).not.toHaveBeenCalled();
  });

  it('maps an anonymous sign-in error result to network', async () => {
    auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    auth.signInAnonymously.mockResolvedValue({ data: { session: null }, error: { message: 'Anonymous sign-ins are disabled' } });
    await expect(callAi('explorer-article', { country: 'Japan' }, vi.fn())).rejects.toBeInstanceOf(AiError);
  });

  it('maps 429 to quota with guest wording when anonymous', async () => {
    auth.getSession.mockResolvedValue({ data: { session: session(true) }, error: null });
    const f = vi.fn(async () => jsonResponse(429, { error: { code: 'quota', message: 'limit' } }));
    const err = (await callAi('explorer-article', { country: 'Japan' }, f).catch((e) => e)) as Error;
    expect(err).toMatchObject({ code: 'quota' });
    expect(err.message).toMatch(/Create a free account/);
  });

  it('maps 429 to quota with account wording when registered', async () => {
    auth.getSession.mockResolvedValue({ data: { session: session(false) }, error: null });
    const f = vi.fn(async () => jsonResponse(429, { error: { code: 'quota', message: 'limit' } }));
    const err = (await callAi('explorer-article', { country: 'Japan' }, f).catch((e) => e)) as Error;
    expect(err.message).toMatch(/Come back tomorrow/);
  });

  it('maps 502 to upstream with the server message', async () => {
    auth.getSession.mockResolvedValue({ data: { session: session() }, error: null });
    const f = vi.fn(async () => jsonResponse(502, { error: { code: 'upstream', message: 'The AI tutor is busy, please try again.' } }));
    await expect(callAi('explorer-article', { country: 'Japan' }, f)).rejects.toMatchObject({ code: 'upstream', message: 'The AI tutor is busy, please try again.' });
  });

  it('maps fetch rejection to network', async () => {
    auth.getSession.mockResolvedValue({ data: { session: session() }, error: null });
    const f = vi.fn(async () => { throw new TypeError('Failed to fetch'); });
    await expect(callAi('explorer-article', { country: 'Japan' }, f)).rejects.toMatchObject({ code: 'network' });
  });

  it('maps a non-JSON error page to upstream', async () => {
    auth.getSession.mockResolvedValue({ data: { session: session() }, error: null });
    const f = vi.fn(async () => new Response('<html>oops</html>', { status: 500 }));
    await expect(callAi('explorer-article', { country: 'Japan' }, f)).rejects.toMatchObject({ code: 'upstream' });
  });
});
