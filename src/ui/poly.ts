import type { PolySkinName } from './tokens';

export type PolyMood = 'idle' | 'thinking' | 'happy' | 'gentle' | 'celebrate';

const BANDS: PolySkinName[] = ['grey', 'green', 'blue', 'purple', 'orange'];

/** Poly's colour for a level: a new colour every two levels, gold from level 11. */
export function polySkin(level: number): PolySkinName {
  const lvl = Number.isFinite(level) && level >= 1 ? Math.floor(level) : 1;
  return BANDS[Math.floor((lvl - 1) / 2)] ?? 'gold';
}

/**
 * Poly's reaction to a mission turn. The AI's per-turn score (0-30) only picks the mood;
 * it is never shown as XP, because the server awards mission XP on completion.
 */
export function moodForTurn(xp: unknown): 'happy' | 'gentle' {
  return typeof xp === 'number' && xp >= 20 ? 'happy' : 'gentle';
}
