import type { Session } from '@supabase/supabase-js';
import { supabase } from '../supabaseClient';

/** The current session, or a new anonymous guest session if the visitor has none. */
export async function ensureSession(): Promise<Session> {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session;
  const { data: anon, error } = await supabase.auth.signInAnonymously();
  if (error || !anon.session) throw new Error(error?.message ?? 'Could not start a guest session');
  return anon.session;
}

/** True when there is no session or the session belongs to an anonymous guest. */
export function isGuest(session: Session | null | undefined): boolean {
  return !session || session.user?.is_anonymous === true;
}
