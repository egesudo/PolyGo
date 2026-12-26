import { describe, expect, it } from 'vitest';
import { moodForTurn, polySkin, type PolyMood } from './poly';
import { POLY_LINES, polyLine } from './polyLines';
import { POLY_SKINS } from './tokens';

describe('polySkin', () => {
  it('changes colour every two levels', () => {
    expect(polySkin(1)).toBe('grey');
    expect(polySkin(2)).toBe('grey');
    expect(polySkin(3)).toBe('green');
    expect(polySkin(4)).toBe('green');
    expect(polySkin(5)).toBe('blue');
    expect(polySkin(6)).toBe('blue');
    expect(polySkin(7)).toBe('purple');
    expect(polySkin(9)).toBe('orange');
    expect(polySkin(10)).toBe('orange');
    expect(polySkin(11)).toBe('gold');
    expect(polySkin(40)).toBe('gold');
  });
  it('treats missing or odd levels as level 1', () => {
    expect(polySkin(0)).toBe('grey');
    expect(polySkin(-3)).toBe('grey');
    expect(polySkin(Number.NaN)).toBe('grey');
  });
  it('has a colour for every skin', () => {
    for (const name of ['grey', 'green', 'blue', 'purple', 'orange', 'gold'] as const) {
      expect(POLY_SKINS[name]).toMatch(/^#[0-9A-F]{6}$/);
    }
  });
});

describe('moodForTurn', () => {
  it('is happy from 20 XP up', () => {
    expect(moodForTurn(20)).toBe('happy');
    expect(moodForTurn(30)).toBe('happy');
  });
  it('is gentle below 20 or when the value is missing', () => {
    expect(moodForTurn(19)).toBe('gentle');
    expect(moodForTurn(0)).toBe('gentle');
    expect(moodForTurn(undefined)).toBe('gentle');
    expect(moodForTurn('x')).toBe('gentle');
  });
});

describe('polyLine', () => {
  const moods: PolyMood[] = ['idle', 'thinking', 'happy', 'gentle', 'celebrate'];
  it('is the same for the same mood and seed', () => {
    for (const m of moods) expect(polyLine(m, 3)).toBe(polyLine(m, 3));
  });
  it('works with a negative seed', () => {
    expect(POLY_LINES.happy).toContain(polyLine('happy', -5));
  });
  it('has at least 4 short lines per mood', () => {
    for (const m of moods) {
      expect(POLY_LINES[m].length).toBeGreaterThanOrEqual(4);
      for (const line of POLY_LINES[m]) expect(line.length).toBeLessThanOrEqual(80);
    }
  });
  it("includes the retry line for gentle", () => {
    expect(POLY_LINES.gentle).toContain("Let's try that again.");
  });
});
