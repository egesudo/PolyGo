import { supabase } from '../supabaseClient';

export type XpSource = 'mission' | 'explorer' | 'writing';

export interface XpResult {
  xp: number;
  level: number;
  streak: number;
  awarded: number;
}

/** Asks the server to award XP for a finished activity. Returns the updated profile stats, or null on failure. */
export async function awardXp(source: XpSource, refId: string): Promise<XpResult | null> {
  try {
    const { data, error } = await supabase.rpc('award_xp', { p_source: source, p_ref_id: refId });
    if (error) {
      console.error('award_xp failed:', error.message);
      return null;
    }
    const row = Array.isArray(data) ? data[0] : data;
    return (row as XpResult) ?? null;
  } catch (err) {
    console.error('award_xp failed:', (err as Error).message);
    return null;
  }
}
