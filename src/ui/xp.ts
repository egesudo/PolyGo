export const XP_PER_LEVEL = 500;

export interface XpProgress {
  level: number;
  intoLevel: number;
  perLevel: typeof XP_PER_LEVEL;
  percent: number;
}

/** Level maths shared with the award_xp RPC: level = floor(xp / 500) + 1. */
export function xpProgress(xp: number): XpProgress {
  const safe = Number.isFinite(xp) && xp > 0 ? xp : 0;
  const intoLevel = safe % XP_PER_LEVEL;
  return {
    level: Math.floor(safe / XP_PER_LEVEL) + 1,
    intoLevel,
    perLevel: XP_PER_LEVEL,
    percent: (intoLevel / XP_PER_LEVEL) * 100,
  };
}
