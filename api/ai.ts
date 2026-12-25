import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleAiRequest } from '../server/ai/handler.js';
import { buildAiDeps } from '../server/supabase.js';

/** Vercel Node function: POST /api/ai { task, params } with Authorization: Bearer <supabase access token>. */
export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse): Promise<void> {
  const result = await handleAiRequest(
    { method: req.method ?? 'GET', authorization: req.headers.authorization, body: req.body },
    buildAiDeps(process.env),
  );
  res.statusCode = result.status;
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(result.body));
}
