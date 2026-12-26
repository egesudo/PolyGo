import { toCefr, type Cefr } from '../lib/levels';

export type Track = 'daily' | 'work';

export interface MissionScenario {
  id: string;
  title: string;
  description: string;
  task?: string;
  level: Cefr;
  track: Track;
  role?: string;
  category?: string;
  isAi?: boolean;
}

export interface MissionFilters {
  language: string;
  level: Cefr;
  track: Track;
  role: string | null;
}

export const DEFAULT_FILTERS: MissionFilters = { language: 'English', level: 'A1', track: 'daily', role: null };

const FILTERS_KEY = 'polygo:mission-filters';
const LEVELS: readonly Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

/** A retrieval_scenarios row as a mission card, or null when it has no id or title. */
export function toScenario(row: Record<string, unknown>): MissionScenario | null {
  const id = str(row.id) ?? (typeof row.id === 'number' ? String(row.id) : undefined);
  const title = str(row.title);
  if (!id || !title) return null;
  const track: Track = str(row.path)?.toLowerCase() === 'job' ? 'work' : 'daily';
  const s: MissionScenario = {
    id,
    title,
    description: str(row.description) ?? '',
    level: toCefr(str(row.difficulty)),
    track,
  };
  const task = str(row.task);
  if (task) s.task = task;
  const role = str(row.role);
  if (track === 'work' && role) s.role = role;
  const category = str(row.category);
  if (category) s.category = category;
  return s;
}

/** Work roles found in the list, unique and alphabetical. */
export function rolesFor(list: MissionScenario[]): string[] {
  const roles = new Set<string>();
  for (const s of list) if (s.track === 'work' && s.role) roles.add(s.role);
  return [...roles].sort((a, b) => a.localeCompare(b));
}

/** The role to filter by: the chosen one if it still exists, else the first role. Null on the daily track. */
export function resolveRole(list: MissionScenario[], f: MissionFilters): string | null {
  if (f.track !== 'work') return null;
  const roles = rolesFor(list);
  if (f.role && roles.includes(f.role)) return f.role;
  return roles[0] ?? null;
}

/** Scenarios for the filters: matching AI scenarios first (newest first), then the rest by title. */
export function filterScenarios(db: MissionScenario[], ai: MissionScenario[], f: MissionFilters): MissionScenario[] {
  const role = resolveRole([...db, ...ai], f);
  const matches = (s: MissionScenario) =>
    s.level === f.level && s.track === f.track && (f.track !== 'work' || s.role === role);
  const fromDb = db.filter(matches).sort((a, b) => a.title.localeCompare(b.title));
  return [...ai.filter(matches), ...fromDb];
}

/** The first mission in the list that is neither the current one nor already completed. */
export function nextMission(list: MissionScenario[], completed: ReadonlySet<string>, currentId: string): MissionScenario | null {
  return list.find((s) => s.id !== currentId && !completed.has(s.id)) ?? null;
}

export function readFilters(storage: Storage | null): MissionFilters {
  try {
    const raw = storage?.getItem(FILTERS_KEY);
    if (!raw) return { ...DEFAULT_FILTERS };
    const v = JSON.parse(raw) as Partial<MissionFilters>;
    if (
      typeof v.language !== 'string' || !v.language ||
      !LEVELS.includes(v.level as Cefr) ||
      (v.track !== 'daily' && v.track !== 'work') ||
      (v.role !== null && typeof v.role !== 'string')
    ) {
      return { ...DEFAULT_FILTERS };
    }
    return { language: v.language, level: v.level as Cefr, track: v.track, role: v.role };
  } catch {
    return { ...DEFAULT_FILTERS };
  }
}

export function writeFilters(storage: Storage | null, f: MissionFilters): void {
  try {
    storage?.setItem(FILTERS_KEY, JSON.stringify(f));
  } catch {
    // Storage full or blocked: the choice simply isn't remembered.
  }
}
