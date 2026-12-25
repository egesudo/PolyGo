import { createClient } from "@supabase/supabase-js";

// --- SUPABASE CONFIGURATION ---
// Replace the values below with your actual Supabase project credentials.
// You can find these in your Supabase Project Settings > API.

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || "https://kghosyhfubdaeufkbwfl.supabase.co").replace(/\/rest\/v1\/?$/, "");
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_DeIYCyPmKupBLRBN9El2lw_K9UqA9NB";

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn("Supabase credentials missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.");
}

// --- INITIALIZE CLIENT ---
export const supabase = createClient(
  SUPABASE_URL || "", 
  SUPABASE_ANON_KEY || ""
);

// --- AUTH FUNCTIONS ---
/**
 * Google sign-in by full-page redirect. A guest (anonymous) session is upgraded
 * in place with linkIdentity, so its XP and history are kept.
 * @param {string} [next] path to return to after sign-in (defaults to /dashboard)
 */
export async function signInWithGoogle(next) {
  const path = typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
  const options = {
    redirectTo: window.location.origin + path,
    queryParams: { access_type: 'offline', prompt: 'select_account' },
  };
  const { data } = await supabase.auth.getSession();
  const { error } = data.session?.user?.is_anonymous
    ? await supabase.auth.linkIdentity({ provider: 'google', options })
    : await supabase.auth.signInWithOAuth({ provider: 'google', options });
  if (error) throw error;
}
