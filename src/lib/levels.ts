export type Cefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

const CEFR: readonly string[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const LABELS: Record<string, Cefr> = { beginner: 'A2', intermediate: 'B1', advanced: 'C1' };

/** CEFR level for a UI difficulty label ("Beginner") or CEFR code ("b2"). Defaults to B1. */
export function toCefr(level: string | null | undefined): Cefr {
  const v = (level ?? '').trim();
  if (CEFR.includes(v.toUpperCase())) return v.toUpperCase() as Cefr;
  return LABELS[v.toLowerCase()] ?? 'B1';
}
