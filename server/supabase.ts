import { createClient } from '@supabase/supabase-js';
import type { AiDeps } from './ai/handler.js';
import { makeGemini } from './ai/gemini.js';

// Publishable defaults, same as src/supabaseClient.js (safe to ship; RLS protects data).
const DEFAULT_URL = 'https://kghosyhfubdaeufkbwfl.supabase.co';
const DEFAULT_ANON_KEY = 'sb_publishable_DeIYCyPmKupBLRBN9El2lw_K9UqA9NB';
export const DEFAULT_MODEL = 'gemini-3-flash-preview';

type Env = Record<string, string | undefined>;

function supabaseConfig(env: Env) {
  const url = (env.SUPABASE_URL ?? env.VITE_SUPABASE_URL ?? DEFAULT_URL).replace(/\/rest\/v1\/?$/, '');
  const anonKey = env.SUPABASE_ANON_KEY ?? env.VITE_SUPABASE_ANON_KEY ?? DEFAULT_ANON_KEY;
  return { url, anonKey };
}

export function makeSupabaseDeps(env: Env): Pick<AiDeps, 'verifyUser' | 'consumeQuota'> {
  const { url, anonKey } = supabaseConfig(env);
  const clientFor = (token: string) =>
    createClient(url, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

  return {
    async verifyUser(token) {
      const { data, error } = await clientFor(token).auth.getUser(token);
      if (error || !data.user) return null;
      return { id: data.user.id, isAnonymous: data.user.is_anonymous === true };
    },
    async consumeQuota(token) {
      const { data, error } = await clientFor(token).rpc('consume_ai_quota');
      if (error) throw new Error(`consume_ai_quota failed: ${error.message}`);
      return data === true;
    },
  };
}

export function buildAiDeps(env: Env): AiDeps {
  const apiKey = env.GEMINI_API_KEY;
  const generate = apiKey
    ? makeGemini({ apiKey, model: env.GEMINI_MODEL ?? DEFAULT_MODEL })
    : async () => {
        throw new Error('GEMINI_API_KEY is not configured on the server');
      };
  return { ...makeSupabaseDeps(env), generate };
}
