/**
 * Server-side registry of the AI tasks PolyGo supports.
 *
 * The client never sends a prompt: it names a task and passes small,
 * validated parameters. Prompts and response schemas live here, so the
 * /api/ai endpoint cannot be used as a general-purpose Gemini proxy.
 */

export type TaskName =
  | 'practice-test'
  | 'mission-scenarios'
  | 'mission-turn'
  | 'explorer-article'
  | 'vocab-reading';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export interface GeminiContent {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface GeminiRequest {
  contents: GeminiContent[];
  generationConfig: {
    responseMimeType: 'application/json';
    responseSchema: object;
  };
}

export interface TaskDef<P> {
  parse(params: unknown): P;
  build(p: P): GeminiRequest;
}

const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
type Cefr = (typeof CEFR)[number];

// ---------- validation helpers ----------

function obj(params: unknown): Record<string, unknown> {
  if (typeof params !== 'object' || params === null || Array.isArray(params)) {
    throw new ValidationError('params must be an object');
  }
  return params as Record<string, unknown>;
}

function str(o: Record<string, unknown>, key: string, max: number, min = 1): string {
  const v = o[key];
  if (typeof v !== 'string') throw new ValidationError(`${key} must be a string`);
  const t = v.trim();
  if (t.length < min || t.length > max) throw new ValidationError(`${key} must be ${min}-${max} characters`);
  return t;
}

function optStr(o: Record<string, unknown>, key: string, max: number): string | undefined {
  return o[key] === undefined || o[key] === null || o[key] === '' ? undefined : str(o, key, max);
}

function oneOf<T extends string>(o: Record<string, unknown>, key: string, allowed: readonly T[]): T {
  const v = o[key];
  if (typeof v !== 'string' || !(allowed as readonly string[]).includes(v)) {
    throw new ValidationError(`${key} must be one of ${allowed.join(', ')}`);
  }
  return v as T;
}

function bool(o: Record<string, unknown>, key: string): boolean {
  if (typeof o[key] !== 'boolean') throw new ValidationError(`${key} must be a boolean`);
  return o[key] as boolean;
}

function userPrompt(text: string): GeminiContent {
  return { role: 'user', parts: [{ text }] };
}

function json(contents: GeminiContent[], responseSchema: object): GeminiRequest {
  return { contents, generationConfig: { responseMimeType: 'application/json', responseSchema } };
}

// ---------- schemas (Gemini OpenAPI subset) ----------

const S = {
  str: { type: 'STRING' },
  int: { type: 'INTEGER' },
  arr: (items: object, extra: object = {}) => ({ type: 'ARRAY', items, ...extra }),
  obj: (properties: Record<string, object>, required = Object.keys(properties)) => ({ type: 'OBJECT', properties, required }),
};

const MCQ = S.obj({ question: S.str, options: S.arr(S.str, { minItems: 4, maxItems: 4 }), correct: S.int });

// ---------- tasks ----------

interface PracticeTestParams { testName: string; level: Cefr; kind: 'language' | 'job' }
interface MissionScenariosParams { language: string; level: Cefr; track: 'direct' | 'job'; role?: string }
interface MissionTurnParams {
  scenario: string; level: Cefr; language: string;
  history: { role: 'user' | 'ai'; content: string }[];
  message: string; finalTurn: boolean;
}
interface ExplorerArticleParams { country: string }
interface VocabReadingParams { language: string; level: string; words: string[] }

const practiceTest: TaskDef<PracticeTestParams> = {
  parse(params) {
    const o = obj(params);
    return { testName: str(o, 'testName', 80), level: oneOf(o, 'level', CEFR), kind: oneOf(o, 'kind', ['language', 'job'] as const) };
  },
  build(p) {
    return json(
      [userPrompt(
        `Generate a rigorous practice test with exactly 10 multiple-choice questions.
Target: ${p.testName} (${p.level} level).
Type: ${p.kind === 'language' ? 'General Language Proficiency' : 'Job-Specific Technical Proficiency'}.
Questions must be logical, challenging, and strictly appropriate for the ${p.level} level.
Each question has exactly 4 options; "correct" is the 0-based index of the right option.`,
      )],
      S.arr(MCQ, { minItems: 10, maxItems: 10 }),
    );
  },
};

const missionScenarios: TaskDef<MissionScenariosParams> = {
  parse(params) {
    const o = obj(params);
    const track = oneOf(o, 'track', ['direct', 'job'] as const);
    const role = optStr(o, 'role', 60);
    return { language: str(o, 'language', 40), level: oneOf(o, 'level', CEFR), track, ...(role ? { role } : {}) };
  },
  build(p) {
    return json(
      [userPrompt(
        `Generate 3 diverse and engaging practice conversation scenarios for a language learning app.
Language: ${p.language}
Level: ${p.level} (CEFR)
Track: ${p.track === 'job' ? 'Professional' : 'Social/Daily life'}
${p.track === 'job' && p.role ? `Role: ${p.role}` : 'General path (daily/social situations)'}
Each scenario has a short catchy title and a 2-sentence mission description. Make them relevant to the track and level.`,
      )],
      S.arr(S.obj({ title: S.str, description: S.str }), { minItems: 3, maxItems: 3 }),
    );
  },
};

const missionTurn: TaskDef<MissionTurnParams> = {
  parse(params) {
    const o = obj(params);
    const rawHistory = o.history ?? [];
    if (!Array.isArray(rawHistory) || rawHistory.length > 20) throw new ValidationError('history must be an array of at most 20 turns');
    const history = rawHistory.map((h) => {
      const t = obj(h);
      return { role: oneOf(t, 'role', ['user', 'ai'] as const), content: str(t, 'content', 1000) };
    });
    return {
      scenario: str(o, 'scenario', 120),
      level: oneOf(o, 'level', CEFR),
      language: str(o, 'language', 40),
      history,
      message: str(o, 'message', 1000),
      finalTurn: bool(o, 'finalTurn'),
    };
  },
  build(p) {
    const instructions = `Act as a realistic character in a two-person conversation for this language practice scenario.
Scenario: ${p.scenario}
Difficulty level: ${p.level}
Target language: ${p.language}
The user is your conversation partner. Stay in character and use natural language appropriate for the ${p.level} level.
Keep your reply short so the learner isn't overwhelmed, and write it in the target language.
"feedback": a brief correction of the learner's last message, or "Perfect!" if it was correct.
"xp": 10-30 based on the quality of the learner's last message.
${p.finalTurn
  ? 'This is the FINAL turn: wrap up the conversation naturally with a goodbye or concluding remark. "hints" must be empty.'
  : '"hints": exactly 3 very short (1-3 words), simple, relaxed possible answers the learner could say next.'}`;
    return json(
      [
        ...p.history.map((h): GeminiContent => ({ role: h.role === 'ai' ? 'model' : 'user', parts: [{ text: h.content }] })),
        userPrompt(`${p.message}\n\n---\n${instructions}`),
      ],
      S.obj({ reply: S.str, feedback: S.str, xp: S.int, hints: S.arr(S.str, { maxItems: 3 }) }),
    );
  },
};

const explorerArticle: TaskDef<ExplorerArticleParams> = {
  parse(params) {
    return { country: str(obj(params), 'country', 60) };
  },
  build(p) {
    return json(
      [userPrompt(
        `Create a cultural reading article for language learners about ${p.country}.
The tone is friendly, in simple English, with relevant emojis used naturally in the text.
Write exactly 4 sections, in this order: "Food & Drinks" (🍽️), "Social Etiquette & Rules" (🤝), "Daily Life & Culture" (🏙️), "Fun Facts" (🎉).
The content is 200-400 words in total.
Add a quiz of exactly 5 questions about the article; each has 4 options, "correctAnswer" is the 0-based index, and "explanation" says why.`,
      )],
      S.obj({
        countryName: S.str,
        title: S.str,
        sections: S.arr(S.obj({ title: S.str, emoji: S.str, content: S.str }), { minItems: 4, maxItems: 4 }),
        quiz: S.arr(
          S.obj({ question: S.str, options: S.arr(S.str, { minItems: 4, maxItems: 4 }), correctAnswer: S.int, explanation: S.str }),
          { minItems: 5, maxItems: 5 },
        ),
      }),
    );
  },
};

const vocabReading: TaskDef<VocabReadingParams> = {
  parse(params) {
    const o = obj(params);
    const words = o.words;
    if (!Array.isArray(words) || words.length < 1 || words.length > 20) throw new ValidationError('words must contain 1-20 items');
    return {
      language: str(o, 'language', 40),
      level: str(o, 'level', 20),
      words: words.map((_, i) => str(words as unknown as Record<string, unknown>, String(i), 40)),
    };
  },
  build(p) {
    return json(
      [userPrompt(
        `Write a reading text in ${p.language} at ${p.level} level.
The text MUST naturally include these vocabulary words: ${p.words.join(', ')}.
Give it a catchy title. The story is around 150-200 words.
"translations" lists each target word with its meaning in English.`,
      )],
      S.obj({ title: S.str, story: S.str, translations: S.arr(S.obj({ word: S.str, meaning: S.str })) }),
    );
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TASKS: { [K in TaskName]: TaskDef<any> } = {
  'practice-test': practiceTest,
  'mission-scenarios': missionScenarios,
  'mission-turn': missionTurn,
  'explorer-article': explorerArticle,
  'vocab-reading': vocabReading,
};

export function isTaskName(x: unknown): x is TaskName {
  return typeof x === 'string' && Object.prototype.hasOwnProperty.call(TASKS, x);
}
