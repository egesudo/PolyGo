import { createClient } from "@supabase/supabase-js";

// --- SUPABASE CONFIGURATION ---
// Replace the values below with your actual Supabase project credentials.
// You can find these in your Supabase Project Settings > API.

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://kghosyhfubdaeufkbwfl.supabase.co";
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
export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
      // Using skipBrowserRedirect: true allows us to open the URL in a popup
      // which is required for AI Studio's iframe environment.
      skipBrowserRedirect: true,
      redirectTo: window.location.origin + '/auth-callback.html',
    },
  });

  if (error) throw error;
  if (!data?.url) throw new Error("No URL returned from Supabase auth.");

  // Open the Supabase Auth URL in a popup
  const width = 600;
  const height = 700;
  const left = window.screenX + (window.outerWidth - width) / 2;
  const top = window.screenY + (window.outerHeight - height) / 2;
  
  const popup = window.open(
    data.url,
    "supabase-auth",
    `width=${width},height=${height},left=${left},top=${top}`
  );

  return popup;
}
