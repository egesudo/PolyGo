import { supabase } from '../supabaseClient';
import { ensureSession } from '../lib/session';
import { toScenario, type MissionScenario } from './filters';
import { MISSION_TURNS, newRecord, readAiScenarios, sessionStore, type MissionRecord } from './store';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Opens a guest session if needed and creates the retrieval_sessions row. Throws if the row can't be made. */
export async function startMission(scenario: MissionScenario, language: string): Promise<MissionRecord> {
  await ensureSession();
  const { data, error } = await supabase
    .from('retrieval_sessions')
    .insert([{
      ...(UUID.test(scenario.id) ? { scenario_id: scenario.id } : {}),
      scenario_title: scenario.title.slice(0, 120),
      turns_remaining: MISSION_TURNS,
    }])
    .select()
    .single();
  if (error || !data?.id) throw new Error(error?.message ?? 'Could not start the mission');
  return newRecord(scenario, language, String(data.id));
}

/** The scenario for a mission address: AI ones from this tab, others from the database. Null if none. */
export async function findScenario(id: string): Promise<MissionScenario | null> {
  if (id.startsWith('ai-')) return readAiScenarios(sessionStore()).find((s) => s.id === id) ?? null;
  if (!UUID.test(id)) return null;
  const { data, error } = await supabase.from('retrieval_scenarios').select('*').eq('id', id).limit(1);
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : null;
  return row ? toScenario(row as Record<string, unknown>) : null;
}
