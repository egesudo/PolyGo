import { describe, expect, it } from 'vitest';
import { xpProgress } from './xp';

describe('xpProgress', () => {
  it('starts at level 1 with an empty bar', () => {
    expect(xpProgress(0)).toEqual({ level: 1, intoLevel: 0, perLevel: 500, percent: 0 });
  });

  it('510 XP is level 2, 10 XP into it', () => {
    expect(xpProgress(510)).toEqual({ level: 2, intoLevel: 10, perLevel: 500, percent: 2 });
  });

  it('499 XP is still level 1 at 99.8%', () => {
    const p = xpProgress(499);
    expect(p.level).toBe(1);
    expect(p.percent).toBeCloseTo(99.8, 5);
  });

  it('treats negative and NaN XP as zero', () => {
    for (const bad of [-5, Number.NaN]) {
      expect(xpProgress(bad)).toEqual({ level: 1, intoLevel: 0, perLevel: 500, percent: 0 });
    }
  });
});
