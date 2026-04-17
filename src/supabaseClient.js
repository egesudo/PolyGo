import { createClient } from "@supabase/supabase-js";

// --- SUPABASE CONFIGURATION ---
// Replace the values below with your actual Supabase project credentials.
// You can find these in your Supabase Project Settings > API.

const SUPABASE_URL = "https://kghosyhfubdaeufkbwfl.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_DeIYCyPmKupBLRBN9El2lw_K9UqA9NB";

// --- INITIALIZE CLIENT ---
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);
