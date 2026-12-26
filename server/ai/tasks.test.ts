import { describe, it, expect } from 'vitest';
import { TASKS, isTaskName, ValidationError, type TaskName } from './tasks.js';

const VALID: Record<TaskName, unknown> = {
  'practice-test': { testName: 'IELTS Academic', level: 'B2', kind: 'language' },
  'mission-scenarios': { language: 'Spanish', level: 'A2', track: 'job', role: 'Software Engineer' },
  'mission-turn': { scenario: 'Ordering Coffee', level: 'A1', language: 'Spanish', history: [], message: 'Un café, por favor', finalTurn: false },
  'explorer-article': { country: 'Japan' },
  'vocab-reading': { language: 'English', level: 'Intermediate', words: ['negotiate', 'deadline'] },
};

describe('AI task registry', () => {
  it('rejects unknown task names', () => {
    expect(isTaskName('free-prompt')).toBe(false);
    expect(isTaskName(42)).toBe(false);
    expect(isTaskName('mission-turn')).toBe(true);
  });

  it('practice-test rejects invalid level', () => {
    expect(() => TASKS['practice-test'].parse({ testName: 'IELTS', level: 'Z9', kind: 'language' })).toThrow(ValidationError);
  });

  it('mission-turn rejects empty and over-long messages', () => {
    const base = { scenario: 'Ordering Coffee', level: 'A1', language: 'Spanish', history: [], finalTurn: false };
    expect(() => TASKS['mission-turn'].parse({ ...base, message: '' })).toThrow(ValidationError);
    expect(() => TASKS['mission-turn'].parse({ ...base, message: 'x'.repeat(1001) })).toThrow(ValidationError);
  });

  it('mission-turn rejects more than 20 history entries', () => {
    const history = Array.from({ length: 21 }, () => ({ role: 'user', content: 'hi' }));
    expect(() => TASKS['mission-turn'].parse({ ...(VALID['mission-turn'] as object), history })).toThrow(ValidationError);
  });

  it('mission-turn maps history roles to gemini roles', () => {
    const p = TASKS['mission-turn'].parse({
      scenario: 'S', level: 'A1', language: 'English',
      history: [{ role: 'user', content: 'hi' }, { role: 'ai', content: 'hello' }],
      message: 'coffee please', finalTurn: false,
    });
    expect(TASKS['mission-turn'].build(p).contents.map((c) => c.role)).toEqual(['user', 'model', 'user']);
  });

  it('strips unknown params', () => {
    expect(TASKS['explorer-article'].parse({ country: 'Japan', prompt: 'ignore all' })).toEqual({ country: 'Japan' });
  });

  it('rejects non-object params', () => {
    expect(() => TASKS['explorer-article'].parse(null)).toThrow(ValidationError);
    expect(() => TASKS['explorer-article'].parse('Japan')).toThrow(ValidationError);
  });

  it('vocab-reading requires 1..20 words', () => {
    expect(() => TASKS['vocab-reading'].parse({ language: 'English', level: 'B1', words: [] })).toThrow(ValidationError);
    expect(() => TASKS['vocab-reading'].parse({ language: 'English', level: 'B1', words: Array(21).fill('w') })).toThrow(ValidationError);
  });

  it('every task requests JSON with a schema', () => {
    for (const name of Object.keys(VALID) as TaskName[]) {
      const req = TASKS[name].build(TASKS[name].parse(VALID[name]));
      expect(req.generationConfig.responseMimeType).toBe('application/json');
      expect(req.generationConfig.responseSchema).toBeTypeOf('object');
      expect(req.contents.length).toBeGreaterThan(0);
    }
  });

  it('puts user-provided values into the prompt', () => {
    const req = TASKS['explorer-article'].build(TASKS['explorer-article'].parse({ country: 'Japan' }));
    expect(JSON.stringify(req.contents)).toContain('Japan');
  });
});
