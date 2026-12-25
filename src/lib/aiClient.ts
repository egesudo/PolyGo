import type { TaskName } from '../../server/ai/tasks';
import { ensureSession, isGuest } from './session';

export type AiErrorCode = 'auth' | 'invalid' | 'quota' | 'upstream' | 'network';

export class AiError extends Error {
  constructor(public code: AiErrorCode, message: string) {
    super(message);
    this.name = 'AiError';
  }
}

const MESSAGES = {
  guestQuota: "You've used today's free AI turns. Create a free account to get more.",
  accountQuota: "You've reached today's AI limit. Come back tomorrow!",
  network: "Can't reach PolyGo right now. Check your connection and try again.",
  upstream: 'The AI tutor is busy, please try again.',
};

/** Runs a server-side AI task as the current user (a guest session is created if needed). */
export async function callAi<T>(task: TaskName, params: object, fetchImpl: typeof fetch = fetch): Promise<T> {
  let session;
  try {
    session = await ensureSession();
  } catch {
    throw new AiError('network', MESSAGES.network);
  }

  let res: Response;
  try {
    res = await fetchImpl('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ task, params }),
    });
  } catch {
    throw new AiError('network', MESSAGES.network);
  }

  const body = (await res.json().catch(() => null)) as
    | { data?: T; error?: { code?: string; message?: string } }
    | null;
  if (res.ok && body && 'data' in body) return body.data as T;

  if (res.status === 429) throw new AiError('quota', isGuest(session) ? MESSAGES.guestQuota : MESSAGES.accountQuota);
  if (res.status === 401) throw new AiError('auth', body?.error?.message ?? 'Please sign in again.');
  if (res.status === 400) throw new AiError('invalid', body?.error?.message ?? 'That request was not valid.');
  throw new AiError('upstream', body?.error?.message ?? MESSAGES.upstream);
}
