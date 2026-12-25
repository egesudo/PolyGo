import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { COLORS, TEXT_PAIRS } from './tokens';

const hex = (name: string) => (name === 'white' ? '#FFFFFF' : COLORS[name as keyof typeof COLORS]);

describe('contrastRatio', () => {
  it('black on white is 21:1', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });

  it('ink on sun is about 15:1', () => {
    expect(Math.abs(contrastRatio('#0A0A0A', '#FDE047') - 15.0)).toBeLessThan(0.15);
  });
});

describe('TEXT_PAIRS', () => {
  it('every allowed text/background pair meets 4.5:1', () => {
    for (const [fg, bg] of TEXT_PAIRS) {
      expect(contrastRatio(hex(fg), hex(bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('white text on pop is not allowed', () => {
    expect(contrastRatio('#FFFFFF', COLORS.pop)).toBeLessThan(4.5);
    expect(TEXT_PAIRS.some(([fg, bg]) => fg === 'white' && bg === 'pop')).toBe(false);
  });

  it('lists the pairs the components rely on', () => {
    const required = [
      ['ink', 'paper'], ['ink', 'card'], ['muted', 'paper'], ['muted', 'card'], ['ink', 'sun'],
      ['white', 'sky'], ['ink', 'pop'], ['white', 'popStrong'], ['white', 'grape'], ['ink', 'win'],
      ['ink', 'winSoft'], ['white', 'danger'], ['sky', 'paper'],
    ];
    for (const [fg, bg] of required) {
      expect(TEXT_PAIRS.some(([f, b]) => f === fg && b === bg), `${fg} on ${bg}`).toBe(true);
    }
  });
});
