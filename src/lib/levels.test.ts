import { describe, it, expect } from 'vitest';
import { toCefr } from './levels';

describe('toCefr', () => {
  it('maps UI difficulty labels to a CEFR level', () => {
    expect(toCefr('Beginner')).toBe('A2');
    expect(toCefr('Intermediate')).toBe('B1');
    expect(toCefr('Advanced')).toBe('C1');
  });
  it('passes CEFR codes through, case-insensitively', () => {
    expect(toCefr('b2')).toBe('B2');
    expect(toCefr('C2')).toBe('C2');
  });
  it('falls back to B1 for anything else', () => {
    expect(toCefr(null)).toBe('B1');
    expect(toCefr('Expert')).toBe('B1');
  });
});
