import { describe, expect, it } from 'vitest';
import type { MissionScenario } from './filters';
import {
  MISSION_TURNS,
  addAiScenarios,
  clearMission,
  markCompleted,
  missionResult,
  newRecord,
  readAiScenarios,
  readCompleted,
  readMission,
  writeMission,
} from './store';

class MemStorage {
  map = new Map<string, string>();
  get length() { return this.map.size; }
  clear() { this.map.clear(); }
  getItem(k: string) { return this.map.has(k) ? this.map.get(k)! : null; }
  key(i: number) { return [...this.map.keys()][i] ?? null; }
  removeItem(k: string) { this.map.delete(k); }
  setItem(k: string, v: string) { this.map.set(k, String(v)); }
}
const mem = () => new MemStorage() as unknown as Storage & MemStorage;
const broken = () => ({
  getItem() { throw new Error('denied'); },
  setItem() { throw new Error('quota'); },
  removeItem() { throw new Error('denied'); },
}) as unknown as Storage;

const KEY = 'polygo:mission:v1';
const scenario: MissionScenario = { id: 's1', title: 'Allergy at table 4', description: 'd', level: 'B1', track: 'work', role: 'Executive Chef' };

describe('newRecord', () => {
  it('starts an active mission with 7 turns', () => {
    expect(MISSION_TURNS).toBe(7);
    expect(newRecord(scenario, 'Spanish', 'sess-1')).toEqual({
      version: 1, scenario, language: 'Spanish', sessionId: 'sess-1', turns: [], turnsLeft: 7,
      suggestions: [], pendingMessage: null, status: 'active', result: null,
    });
  });
});

describe('readMission / writeMission / clearMission', () => {
  it('round-trips a record', () => {
    const s = mem();
    const r = { ...newRecord(scenario, 'English', null), turns: [{ role: 'user' as const, content: 'Hi' }], turnsLeft: 6 };
    writeMission(s, r);
    expect(readMission(s)).toEqual(r);
    clearMission(s);
    expect(readMission(s)).toBeNull();
  });

  const bad: Record<string, unknown> = {
    'broken JSON': '{bad',
    'another version': { ...newRecord(scenario, 'English', null), version: 2 },
    'no scenario id': { ...newRecord(scenario, 'English', null), scenario: { ...scenario, id: '' } },
    'turns not a list': { ...newRecord(scenario, 'English', null), turns: 'x' },
    'turnsLeft out of range': { ...newRecord(scenario, 'English', null), turnsLeft: 8 },
    'negative turnsLeft': { ...newRecord(scenario, 'English', null), turnsLeft: -1 },
    'unknown status': { ...newRecord(scenario, 'English', null), status: 'paused' },
    'bad turn role': { ...newRecord(scenario, 'English', null), turns: [{ role: 'system', content: 'x' }] },
  };
  for (const [name, value] of Object.entries(bad)) {
    it(`returns null and removes the key for ${name}`, () => {
      const s = mem();
      s.setItem(KEY, typeof value === 'string' ? value : JSON.stringify(value));
      expect(readMission(s)).toBeNull();
      expect(s.getItem(KEY)).toBeNull();
    });
  }

  it('never throws with missing or broken storage', () => {
    expect(readMission(null)).toBeNull();
    expect(readMission(broken())).toBeNull();
    expect(() => writeMission(broken(), newRecord(scenario, 'English', null))).not.toThrow();
    expect(() => clearMission(broken())).not.toThrow();
  });
});

describe('AI scenarios', () => {
  const ai = (n: number): MissionScenario => ({ ...scenario, id: `ai-${n}`, title: `AI ${n}`, isAi: true });
  it('puts the newest first and keeps at most 30', () => {
    const s = mem();
    addAiScenarios(s, [ai(1), ai(2)]);
    const all = addAiScenarios(s, Array.from({ length: 30 }, (_, i) => ai(i + 3)));
    expect(all).toHaveLength(30);
    expect(all[0].id).toBe('ai-3');
    expect(readAiScenarios(s).map((x) => x.id)).toEqual(all.map((x) => x.id));
    expect(readAiScenarios(s).some((x) => x.id === 'ai-1')).toBe(false);
  });
  it('ignores broken data and broken storage', () => {
    const s = mem();
    s.setItem('polygo:ai-scenarios:v1', '{bad');
    expect(readAiScenarios(s)).toEqual([]);
    expect(readAiScenarios(broken())).toEqual([]);
    expect(addAiScenarios(broken(), [ai(1)])).toEqual([ai(1)]);
  });
});

describe('completed missions', () => {
  it('remembers completed ids', () => {
    const s = mem();
    markCompleted(s, 'a');
    markCompleted(s, 'a');
    markCompleted(s, 'b');
    expect([...readCompleted(s)]).toEqual(['a', 'b']);
  });
  it('never throws', () => {
    expect(readCompleted(broken()).size).toBe(0);
    expect(() => markCompleted(broken(), 'a')).not.toThrow();
  });
});

describe('missionResult', () => {
  it('works out a level-up from the server answer alone', () => {
    expect(missionResult({ xp: 1284, level: 3, streak: 4, awarded: 50 }).leveledUp).toBe(false);
    expect(missionResult({ xp: 1510, level: 4, streak: 4, awarded: 50 }).leveledUp).toBe(true);
    expect(missionResult({ xp: 500, level: 2, streak: 1, awarded: 50 }).leveledUp).toBe(true);
    expect(missionResult({ xp: 500, level: 2, streak: 1, awarded: 0 }).leveledUp).toBe(false);
  });
  it('keeps the server values', () => {
    expect(missionResult({ xp: 1284, level: 3, streak: 4, awarded: 50 })).toEqual({ xp: 1284, level: 3, streak: 4, awarded: 50, leveledUp: false });
  });
});
