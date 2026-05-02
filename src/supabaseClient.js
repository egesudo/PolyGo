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
export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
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
  const left = (window.innerWidth - width) / 2 + window.screenX;
  const top = (window.innerHeight - height) / 2 + window.screenY;
  
  const popup = window.open(
    data.url,
    "supabase-auth",
    `toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no, width=${width}, height=${height}, top=${top}, left=${left}`
  );

  // Monitor popup closure as a fallback
  if (popup) {
    const timer = setInterval(() => {
      if (popup.closed) {
        clearInterval(timer);
        // Dispatch a local event as fallback
        window.postMessage("supabase-auth-success", window.location.origin);
      }
    }, 500);
  }

  return popup;
}
