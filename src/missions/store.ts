import type { XpResult } from '../lib/xp';
import { xpProgress } from '../ui/xp';
import type { MissionScenario } from './filters';

export const MISSION_TURNS = 7;

export interface MissionTurn {
  role: 'user' | 'ai';
  content: string;
  feedback?: string;
}

export interface MissionResult extends XpResult {
  leveledUp: boolean;
}

export interface MissionRecord {
  version: 1;
  scenario: MissionScenario;
  language: string;
  sessionId: string | null;
  turns: MissionTurn[];
  turnsLeft: number;
  suggestions: string[];
  pendingMessage: string | null;
  status: 'active' | 'complete';
  result: MissionResult | null;
}

const MISSION_KEY = 'polygo:mission:v1';
const AI_KEY = 'polygo:ai-scenarios:v1';
const COMPLETED_KEY = 'polygo:completed-missions:v1';
const MAX_AI = 30;

/** The mission result to show. A level-up is read from the server answer (XP before this award), not from local state. */
export function missionResult(r: XpResult): MissionResult {
  const before = xpProgress(r.xp - Math.max(0, r.awarded)).level;
  return { ...r, leveledUp: r.awarded > 0 && r.level > before };
}

export function newRecord(scenario: MissionScenario, language: string, sessionId: string | null): MissionRecord {
  return {
    version: 1, scenario, language, sessionId, turns: [], turnsLeft: MISSION_TURNS,
    suggestions: [], pendingMessage: null, status: 'active', result: null,
  };
}

function get(storage: Storage | null, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function set(storage: Storage | null, key: string, value: string): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // Full or blocked storage: the app keeps working, it just can't resume after a refresh.
  }
}

function remove(storage: Storage | null, key: string): void {
  try {
    storage?.removeItem(key);
  } catch {
    // ignore
  }
}

function parse(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const isStr = (v: unknown): v is string => typeof v === 'string';

function isScenario(v: unknown): v is MissionScenario {
  const s = v as MissionScenario;
  return !!s && typeof s === 'object' && isStr(s.id) && s.id !== '' && isStr(s.title) && isStr(s.description)
    && isStr(s.level) && (s.track === 'daily' || s.track === 'work');
}

function isTurn(v: unknown): v is MissionTurn {
  const t = v as MissionTurn;
  return !!t && typeof t === 'object' && (t.role === 'user' || t.role === 'ai') && isStr(t.content)
    && (t.feedback === undefined || isStr(t.feedback));
}

function isRecord(v: unknown): v is MissionRecord {
  const r = v as MissionRecord;
  return !!r && typeof r === 'object' && r.version === 1 && isScenario(r.scenario) && isStr(r.language)
    && (r.sessionId === null || isStr(r.sessionId))
    && Array.isArray(r.turns) && r.turns.every(isTurn)
    && Number.isInteger(r.turnsLeft) && r.turnsLeft >= 0 && r.turnsLeft <= MISSION_TURNS
    && Array.isArray(r.suggestions) && r.suggestions.every(isStr)
    && (r.pendingMessage === null || isStr(r.pendingMessage))
    && (r.status === 'active' || r.status === 'complete')
    && (r.result === null || (typeof r.result === 'object' && typeof r.result.awarded === 'number'));
}

/** The saved mission for this tab, or null. Invalid or old records are removed. */
export function readMission(storage: Storage | null): MissionRecord | null {
  const raw = get(storage, MISSION_KEY);
  if (!raw) return null;
  const v = parse(raw);
  if (isRecord(v)) return v;
  remove(storage, MISSION_KEY);
  return null;
}

export function writeMission(storage: Storage | null, r: MissionRecord): void {
  set(storage, MISSION_KEY, JSON.stringify(r));
}

export function clearMission(storage: Storage | null): void {
  remove(storage, MISSION_KEY);
}

export function readAiScenarios(storage: Storage | null): MissionScenario[] {
  const v = parse(get(storage, AI_KEY));
  return Array.isArray(v) ? v.filter(isScenario) : [];
}

/** Adds new AI scenarios in front of the saved ones (at most 30 kept) and returns the full list. */
export function addAiScenarios(storage: Storage | null, list: MissionScenario[]): MissionScenario[] {
  const fresh = new Set(list.map((s) => s.id));
  const all = [...list, ...readAiScenarios(storage).filter((s) => !fresh.has(s.id))].slice(0, MAX_AI);
  set(storage, AI_KEY, JSON.stringify(all));
  return all;
}

export function readCompleted(storage: Storage | null): Set<string> {
  const v = parse(get(storage, COMPLETED_KEY));
  return new Set(Array.isArray(v) ? v.filter(isStr) : []);
}

export function markCompleted(storage: Storage | null, id: string): void {
  const done = readCompleted(storage);
  done.add(id);
  set(storage, COMPLETED_KEY, JSON.stringify([...done]));
}

function webStorage(kind: 'sessionStorage' | 'localStorage'): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window[kind];
  } catch {
    return null;
  }
}

export const sessionStore = (): Storage | null => webStorage('sessionStorage');
export const localStore = (): Storage | null => webStorage('localStorage');
