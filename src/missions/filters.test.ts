import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FILTERS,
  filterScenarios,
  nextMission,
  readFilters,
  resolveRole,
  rolesFor,
  toScenario,
  writeFilters,
  type MissionFilters,
  type MissionScenario,
} from './filters';

class MemStorage {
  map = new Map<string, string>();
  get length() { return this.map.size; }
  clear() { this.map.clear(); }
  getItem(k: string) { return this.map.has(k) ? this.map.get(k)! : null; }
  key(i: number) { return [...this.map.keys()][i] ?? null; }
  removeItem(k: string) { this.map.delete(k); }
  setItem(k: string, v: string) { this.map.set(k, String(v)); }
}
const mem = () => new MemStorage() as unknown as Storage;
const broken = () => ({
  getItem() { throw new Error('denied'); },
  setItem() { throw new Error('quota'); },
  removeItem() { throw new Error('denied'); },
}) as unknown as Storage;

const sc = (p: Partial<MissionScenario> & { id: string }): MissionScenario => ({
  title: p.id, description: 'd', level: 'B1', track: 'daily', ...p,
});

describe('toScenario', () => {
  it('maps a Direct row to the daily track', () => {
    expect(toScenario({ id: 'u1', title: 'Ordering Coffee', description: 'd', difficulty: 'A1', path: 'Direct', category: 'Social' }))
      .toEqual({ id: 'u1', title: 'Ordering Coffee', description: 'd', level: 'A1', track: 'daily', category: 'Social' });
  });
  it('maps a Job row to the work track with its role', () => {
    const s = toScenario({ id: 'u2', title: 'T', description: 'd', difficulty: 'B1', path: 'Job', role: 'Executive Chef' });
    expect(s?.track).toBe('work');
    expect(s?.role).toBe('Executive Chef');
  });
  it('converts old difficulty labels to CEFR', () => {
    expect(toScenario({ id: 'u3', title: 'T', description: 'd', difficulty: 'Intermediate', path: 'Direct' })?.level).toBe('B1');
  });
  it('keeps the task text when present', () => {
    expect(toScenario({ id: 'u4', title: 'T', description: 'd', task: 'Do it', path: 'Direct' })?.task).toBe('Do it');
  });
  it('returns null for a row without a title or id', () => {
    expect(toScenario({ id: 'u5', description: 'd' })).toBeNull();
    expect(toScenario({ title: 'T', description: 'd' })).toBeNull();
  });
});

const list: MissionScenario[] = [
  sc({ id: 'd2', title: 'Taxi', level: 'A1' }),
  sc({ id: 'd1', title: 'Coffee', level: 'A1' }),
  sc({ id: 'd3', title: 'Passport', level: 'B1' }),
  sc({ id: 'w1', title: 'Supplier delay', track: 'work', role: 'Executive Chef' }),
  sc({ id: 'w2', title: 'Cockpit check', track: 'work', role: 'Airline Pilot' }),
  sc({ id: 'w3', title: 'Allergy', track: 'work', role: 'Executive Chef' }),
];

describe('rolesFor / resolveRole', () => {
  it('lists unique work roles alphabetically', () => {
    expect(rolesFor(list)).toEqual(['Airline Pilot', 'Executive Chef']);
  });
  it('picks the first role when none is chosen, and none on the daily track', () => {
    const work: MissionFilters = { ...DEFAULT_FILTERS, track: 'work', level: 'B1' };
    expect(resolveRole(list, work)).toBe('Airline Pilot');
    expect(resolveRole(list, { ...work, role: 'Executive Chef' })).toBe('Executive Chef');
    expect(resolveRole(list, DEFAULT_FILTERS)).toBeNull();
  });
  it('falls back to the first role when the saved one no longer exists', () => {
    expect(resolveRole(list, { ...DEFAULT_FILTERS, track: 'work', role: 'Astronaut' })).toBe('Airline Pilot');
  });
});

describe('filterScenarios', () => {
  it('matches level and track, sorted by title', () => {
    expect(filterScenarios(list, [], DEFAULT_FILTERS).map((s) => s.id)).toEqual(['d1', 'd2']);
  });
  it('matches the role on the work track', () => {
    const f: MissionFilters = { ...DEFAULT_FILTERS, level: 'B1', track: 'work', role: 'Executive Chef' };
    expect(filterScenarios(list, [], f).map((s) => s.id)).toEqual(['w3', 'w1']);
  });
  it('puts matching AI scenarios first', () => {
    const ai = [sc({ id: 'ai-1', title: 'Zebra', level: 'A1', isAi: true }), sc({ id: 'ai-2', title: 'Other', level: 'C2', isAi: true })];
    expect(filterScenarios(list, ai, DEFAULT_FILTERS).map((s) => s.id)).toEqual(['ai-1', 'd1', 'd2']);
  });
  it('returns an empty list when nothing matches', () => {
    expect(filterScenarios(list, [], { ...DEFAULT_FILTERS, level: 'C2' })).toEqual([]);
  });
});

describe('nextMission', () => {
  it('skips the current and completed missions', () => {
    expect(nextMission(list, new Set(['d1']), 'd2')?.id).toBe('d3');
  });
  it('returns null when nothing is left', () => {
    expect(nextMission([list[0]], new Set(), 'd2')).toBeNull();
  });
});

describe('readFilters / writeFilters', () => {
  it('defaults when storage is missing, broken or invalid', () => {
    expect(readFilters(null)).toEqual(DEFAULT_FILTERS);
    expect(readFilters(broken())).toEqual(DEFAULT_FILTERS);
    const s = mem();
    s.setItem('polygo:mission-filters', '{bad');
    expect(readFilters(s)).toEqual(DEFAULT_FILTERS);
    s.setItem('polygo:mission-filters', JSON.stringify({ language: 'Spanish', level: 'Z9', track: 'daily', role: null }));
    expect(readFilters(s)).toEqual(DEFAULT_FILTERS);
  });
  it('round-trips a saved choice', () => {
    const s = mem();
    const f: MissionFilters = { language: 'Spanish', level: 'B2', track: 'work', role: 'Executive Chef' };
    writeFilters(s, f);
    expect(readFilters(s)).toEqual(f);
  });
  it('does not throw when saving fails', () => {
    expect(() => writeFilters(broken(), DEFAULT_FILTERS)).not.toThrow();
    expect(() => writeFilters(null, DEFAULT_FILTERS)).not.toThrow();
  });
});
