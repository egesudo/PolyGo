import { TASKS, isTaskName, ValidationError, type GeminiRequest } from './tasks.js';

export interface AiDeps {
  verifyUser(token: string): Promise<{ id: string; isAnonymous: boolean } | null>;
  consumeQuota(token: string): Promise<boolean>;
  generate(req: GeminiRequest): Promise<unknown>;
}

export interface AiRequest {
  method: string;
  authorization?: string;
  body: unknown;
}

export type AiErrorCode = 'method' | 'auth' | 'invalid' | 'quota' | 'upstream';

export interface AiResponse {
  status: number;
  body: { data?: unknown; error?: { code: AiErrorCode; message: string } };
}

function fail(status: number, code: AiErrorCode, message: string): AiResponse {
  return { status, body: { error: { code, message } } };
}

export async function handleAiRequest(req: AiRequest, deps: AiDeps): Promise<AiResponse> {
  if (req.method !== 'POST') return fail(405, 'method', 'Use POST.');

  const token = /^Bearer\s+(\S+)$/i.exec(req.authorization ?? '')?.[1];
  if (!token) return fail(401, 'auth', 'Please sign in to use the AI tutor.');
  const user = await deps.verifyUser(token).catch(() => null);
  if (!user) return fail(401, 'auth', 'Your session has expired. Please sign in again.');

  const body = (typeof req.body === 'object' && req.body !== null ? req.body : {}) as { task?: unknown; params?: unknown };
  if (!isTaskName(body.task)) return fail(400, 'invalid', 'Unknown AI task.');
  let geminiRequest: GeminiRequest;
  try {
    const task = TASKS[body.task];
    geminiRequest = task.build(task.parse(body.params));
  } catch (err) {
    if (err instanceof ValidationError) return fail(400, 'invalid', err.message);
    throw err;
  }

  try {
    if (!(await deps.consumeQuota(token))) return fail(429, 'quota', "You've reached today's AI limit.");
    return { status: 200, body: { data: await deps.generate(geminiRequest) } };
  } catch (err) {
    console.error('[api/ai] request failed:', (err as Error).message);
    return fail(502, 'upstream', 'The AI tutor is busy, please try again.');
  }
}
