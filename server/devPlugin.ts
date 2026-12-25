import type { Plugin } from 'vite';
import { handleAiRequest } from './ai/handler.js';
import { buildAiDeps } from './supabase.js';

/** Serves POST /api/ai during `vite dev` with the same handler Vercel runs in production. */
export function aiDevPlugin(env: Record<string, string | undefined>): Plugin {
  return {
    name: 'polygo-ai-dev',
    configureServer(server) {
      server.middlewares.use('/api/ai', (req, res) => {
        let raw = '';
        req.on('data', (chunk) => (raw += chunk));
        req.on('end', async () => {
          let body: unknown = {};
          try {
            body = raw ? JSON.parse(raw) : {};
          } catch {
            body = {};
          }
          const result = await handleAiRequest(
            { method: req.method ?? 'GET', authorization: req.headers.authorization, body },
            buildAiDeps({ ...process.env, ...env }),
          );
          res.statusCode = result.status;
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify(result.body));
        });
      });
    },
  };
}
