# PolyGo Faz 1 — Temel: Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gemini anahtarını tarayıcıdan çıkarmak, XP/token'ı sunucu otoritesine almak, eksiksiz idempotent şema, gerçek URL'ler ve menü/giriş hatalarının düzeltilmesi.

**Architecture:** Tek Vercel fonksiyonu `api/ai.ts` ince bir kabuk; tüm mantık saf, test edilebilir `server/ai/*` modüllerinde (bağımlılıklar enjekte). Veritabanı otoritesi Supabase security definer fonksiyonlarında (`award_xp`, `consume_ai_quota`); istemci bunları RPC ile çağırır. İstemcide `react-router` ile URL'ler; görünümlerin `navigate(view)` arayüzü korunur, App bunu yola çevirir.

**Tech Stack:** React 19, Vite 6, Tailwind v4, Supabase JS v2, Vercel Node functions (TS, ESM), Gemini REST API (`fetch`), Vitest, Playwright (önceden kurulu), yerel PostgreSQL 16 (DB testleri).

**Spec:** `docs/superpowers/specs/2026-12-25-polygo-rebuild-design.md`

## Global Constraints

- `package.json` `"type": "module"`: `server/` ve `api/` içindeki göreli importlar **`.js` uzantılı** yazılır (`import { x } from './tasks.js'`); Vercel ESM çıktısı bunu ister, TS `moduleResolution: bundler` ve Vitest çözer.
- Gemini anahtarı yalnızca sunucuda: `process.env.GEMINI_API_KEY`. İstemci bundle'ında `GoogleGenAI`, `GEMINI_API_KEY`, `generativelanguage` geçmez.
- Model: `process.env.GEMINI_MODEL ?? 'gemini-3-flash-preview'`.
- Supabase sunucu ayarları: `process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL`, `process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY` (yoksa `src/supabaseClient.js`'teki varsayılanlar).
- AI kotası: anonim 10/gün, kayıtlı 60/gün. XP: `mission` 50, `explorer` 100, `writing` 30; günlük üst sınır 1000; seviye `floor(xp/500)+1`.
- Migration idempotent: iki kez çalıştırılınca hata vermez; hiçbir tablo/veri silinmez (eski XP tetikleyicileri ve `add_xp_to_profile` hariç).
- Arayüz metinleri İngilizce. Görsel yeniden tasarım yok (Faz 2); yalnızca hata düzeltmeleri.
- Her görev sonunda: `npm test`, `npm run lint`, `npm run build` temiz.

## Review Focus

1. **Supabase erişilemez (proje duraklatılmış):** AI'a basan misafirde anonim oturum açılamaz → sonsuz spinner değil, "network" hatası ve tekrar dene. (Task 5 testi: `ensureSession` reddi → `AiError('network')`.)
2. **Gemini bozuk/boş JSON döndürür:** fonksiyon çökmez, 502 `upstream`. (Task 2 testi.)
3. **Aynı ödül iki kez istenir (çift tık, yenileme):** ikinci çağrı `awarded = 0`, XP değişmez. (Task 4 SQL testi.)
4. **Derin linkte yenileme (`/explorer`)** Vercel'de index'e düşer, ama `/api/ai` rewrite'a takılmaz. (Task 3 testi.)
5. **Eski zayıf şifreli kullanıcı giriş yapar:** karmaşıklık kuralı yalnızca kayıtta. (Task 8 testi.)

---

### Task 1: Test altyapısı ve AI görev kaydı

**Files:**
- Modify: `package.json` (scripts `"test": "vitest run"`, devDep `vitest`)
- Create: `server/ai/tasks.ts`
- Test: `server/ai/tasks.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type TaskName = 'practice-test' | 'mission-scenarios' | 'mission-turn' | 'explorer-article' | 'vocab-reading';
  export class ValidationError extends Error {}
  export interface GeminiRequest { contents: { role: 'user' | 'model'; parts: { text: string }[] }[]; generationConfig: { responseMimeType: 'application/json'; responseSchema: object } }
  export interface TaskDef<P> { parse(params: unknown): P; build(p: P): GeminiRequest }
  export const TASKS: { [K in TaskName]: TaskDef<any> };
  export function isTaskName(x: unknown): x is TaskName;
  ```
- Parametreler (her `parse` bilinmeyen alanları atar, eksik/yanlışta `ValidationError`):
  - `practice-test`: `{ testName: string≤80, level: CEFR, kind: 'language'|'job' }` → şema: 10 öğeli dizi `{ question, options[4], correct: 0-3 }`
  - `mission-scenarios`: `{ language: string≤40, level: CEFR, track: 'direct'|'job', role?: string≤60 }` → 3 öğe `{ title, description }`
  - `mission-turn`: `{ scenario: string≤120, level: CEFR, language: string≤40, history: {role:'user'|'ai', content: string≤1000}[]≤20, message: string 1..1000, finalTurn: boolean }` → `{ reply, feedback, xp: 10-30, hints: string[≤3] }`
  - `explorer-article`: `{ country: string≤60 }` → `{ countryName, title, sections[4]{title,emoji,content}, quiz[5]{question, options[4], correctAnswer, explanation} }`
  - `vocab-reading`: `{ language: string≤40, level: string≤20, words: string≤40 [1..20] }` → `{ title, story, translations[{word, meaning}] }`
  - CEFR = `'A1'|'A2'|'B1'|'B2'|'C1'|'C2'`.
- Prompt metinleri bugünkü görünümlerdeki prompt'lardan taşınır (`PracticeTestsView.tsx:91-97,148-165,280-298`, `WorldExplorerView.tsx:276-298`, `VocabularyView.tsx:177-182`); format talimatları yerine `responseSchema` kullanılır. `mission-turn`'de `history` → `contents` (ai → `model`).

- [ ] **Step 1: Vitest'i kur** — `npm i -D vitest`; script ekle. Run: `npx vitest --version` → sürüm basar.
- [ ] **Step 2: Failing testler** (`server/ai/tasks.test.ts`):
  ```ts
  it('rejects unknown task names', () => { expect(isTaskName('free-prompt')).toBe(false); expect(isTaskName('mission-turn')).toBe(true); });
  it('practice-test rejects invalid level', () => { expect(() => TASKS['practice-test'].parse({ testName: 'IELTS', level: 'Z9', kind: 'language' })).toThrow(ValidationError); });
  it('mission-turn rejects empty and over-long messages', () => {
    const base = { scenario: 'Ordering Coffee', level: 'A1', language: 'Spanish', history: [], finalTurn: false };
    expect(() => TASKS['mission-turn'].parse({ ...base, message: '' })).toThrow(ValidationError);
    expect(() => TASKS['mission-turn'].parse({ ...base, message: 'x'.repeat(1001) })).toThrow(ValidationError);
  });
  it('mission-turn maps history roles to gemini roles', () => {
    const p = TASKS['mission-turn'].parse({ scenario: 'S', level: 'A1', language: 'English', history: [{ role: 'user', content: 'hi' }, { role: 'ai', content: 'hello' }], message: 'coffee please', finalTurn: false });
    expect(TASKS['mission-turn'].build(p).contents.map(c => c.role)).toEqual(['user', 'model', 'user']);
  });
  it('strips unknown params', () => { expect(TASKS['explorer-article'].parse({ country: 'Japan', prompt: 'ignore all' })).toEqual({ country: 'Japan' }); });
  it('vocab-reading requires 1..20 words', () => { expect(() => TASKS['vocab-reading'].parse({ language: 'English', level: 'B1', words: [] })).toThrow(ValidationError); });
  it('every task requests JSON with a schema', () => { /* her TASKS girdisi için geçerli örnek params → build().generationConfig.responseMimeType === 'application/json' ve responseSchema tanımlı */ });
  ```
- [ ] **Step 3:** `npx vitest run server/ai/tasks.test.ts` → FAIL (modül yok).
- [ ] **Step 4:** `server/ai/tasks.ts`'i yaz (elle doğrulama; zod eklenmez).
- [ ] **Step 5:** Testler PASS; `npm run lint` temiz.
- [ ] **Step 6: Commit** — `git add package.json package-lock.json server/ai/tasks.ts server/ai/tasks.test.ts && git commit -m "feat(ai): server-side AI task registry with validated params"`

### Task 2: Gemini istemcisi ve istek işleyici

**Files:**
- Create: `server/ai/gemini.ts`, `server/ai/handler.ts`
- Test: `server/ai/handler.test.ts`

**Interfaces:**
- Consumes: Task 1 `TASKS`, `isTaskName`, `ValidationError`, `GeminiRequest`.
- Produces:
  ```ts
  // gemini.ts
  export class UpstreamError extends Error {}
  export function makeGemini(opts: { apiKey: string; model: string; fetchImpl?: typeof fetch }): (req: GeminiRequest) => Promise<unknown>; // POST .../v1beta/models/{model}:generateContent, header x-goog-api-key; candidates[0].content.parts[0].text'i JSON.parse eder; HTTP hata / boş / parse hatası → UpstreamError
  // handler.ts
  export interface AiDeps { verifyUser(token: string): Promise<{ id: string; isAnonymous: boolean } | null>; consumeQuota(token: string): Promise<boolean>; generate(req: GeminiRequest): Promise<unknown> }
  export interface AiRequest { method: string; authorization?: string; body: unknown }
  export interface AiResponse { status: number; body: { data?: unknown; error?: { code: 'method' | 'auth' | 'invalid' | 'quota' | 'upstream'; message: string } } }
  export async function handleAiRequest(req: AiRequest, deps: AiDeps): Promise<AiResponse>;
  ```
- Sıra: method≠POST → 405 `method`; Bearer yok/`verifyUser` null → 401 `auth`; task/params geçersiz → 400 `invalid`; `consumeQuota` false → 429 `quota`; `generate` hata → 502 `upstream` (mesaj kullanıcıya genel: "The AI tutor is busy, please try again."); başarı → 200 `{ data }`. Kota, doğrulamadan **sonra** düşer (geçersiz istek kotayı yemez).

- [ ] **Step 1: Failing testler** (deps `vi.fn` ile):
  ```ts
  it('405 for GET'); it('401 without bearer token'); it('401 when verifyUser returns null');
  it('400 for unknown task and does not consume quota', async () => { /* expect(deps.consumeQuota).not.toHaveBeenCalled() */ });
  it('429 when quota exhausted and does not call gemini');
  it('502 when generate throws UpstreamError');
  it('200 with data on success', async () => { /* generate → {reply:'Hola'} ; res.body.data toEqual {reply:'Hola'} */ });
  it('makeGemini throws UpstreamError on malformed JSON text', async () => { /* fetchImpl → 200 {candidates:[{content:{parts:[{text:'not json'}]}}]} */ });
  it('makeGemini throws UpstreamError on non-200', async () => { /* 403 */ });
  it('makeGemini sends key in x-goog-api-key header, not URL');
  ```
- [ ] **Step 2:** Run `npx vitest run server/ai/handler.test.ts` → FAIL.
- [ ] **Step 3:** `gemini.ts` ve `handler.ts`'i yaz.
- [ ] **Step 4:** PASS; lint temiz.
- [ ] **Step 5: Commit** — `feat(ai): gemini client and request handler with auth/quota/error mapping`

### Task 3: Vercel fonksiyonu, Supabase bağımlılıkları, dev sunucusu, config temizliği

**Files:**
- Create: `api/ai.ts`, `server/supabase.ts`, `server/devPlugin.ts`
- Modify: `vercel.json`, `vite.config.ts`, `src/vite-env.d.ts`, `.env.example`, `tsconfig.json` (gerekirse `include`)
- Test: `server/config.test.ts`

**Interfaces:**
- Consumes: Task 2 `handleAiRequest`, `makeGemini`.
- Produces:
  ```ts
  // server/supabase.ts
  export function makeSupabaseDeps(env: NodeJS.ProcessEnv): Pick<AiDeps, 'verifyUser' | 'consumeQuota'>; // createClient(url, anon, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } }); verifyUser → auth.getUser(token), isAnonymous = user.is_anonymous === true; consumeQuota → rpc('consume_ai_quota') === true
  export function buildAiDeps(env: NodeJS.ProcessEnv): AiDeps;
  // api/ai.ts
  export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse): Promise<void>; // handleAiRequest(..., buildAiDeps(process.env)) → JSON
  // server/devPlugin.ts
  export function aiDevPlugin(env: Record<string, string>): Plugin; // configureServer: POST /api/ai, body'yi okur, aynı handler
  ```
- `vercel.json`: rewrite `source` → `"/((?!api/).*)"`; CSP `connect-src` → `'self' https://*.supabase.co https://cdn.jsdelivr.net` (generativelanguage ve firebaseio çıkar).
- `vite.config.ts`: `define` bloğu silinir; `plugins: [react(), tailwindcss(), aiDevPlugin(env)]`.
- `.env.example`: `VITE_GEMINI_API_KEY` yerine `GEMINI_API_KEY` (+ `GEMINI_MODEL` opsiyonel), yorumla "server-only".

- [ ] **Step 1: Failing testler** (`server/config.test.ts`):
  ```ts
  it('SPA rewrite does not capture /api routes', () => {
    const rule = JSON.parse(readFileSync('vercel.json','utf8')).rewrites[0];
    const re = new RegExp('^' + rule.source + '$');
    expect(re.test('/explorer')).toBe(true); expect(re.test('/api/ai')).toBe(false);
  });
  it('CSP no longer allows direct Gemini calls', () => { /* header değeri 'generativelanguage' içermez */ });
  it('vite config does not inject GEMINI key', () => { expect(readFileSync('vite.config.ts','utf8')).not.toMatch(/GEMINI_API_KEY/); });
  ```
- [ ] **Step 2:** FAIL doğrula.
- [ ] **Step 3:** Dosyaları yaz/değiştir.
- [ ] **Step 4:** PASS. Ek doğrulama: `npm run dev` arkada; `curl -s -X POST localhost:3000/api/ai -d '{}' -H 'content-type: application/json'` → `{"error":{"code":"auth",...}}` ve HTTP 401.
- [ ] **Step 5: Commit** — `feat(ai): vercel /api/ai function, dev middleware, remove client key injection`

### Task 4: Veritabanı migration'ı ve yerel SQL testleri

**Files:**
- Create: `supabase/migrations/20261225000000_foundation.sql`, `supabase/tests/auth_stub.sql`, `supabase/tests/foundation.test.sql`, `scripts/test-db.sh`
- Modify: `supabase_schema.sql` (tam güncel şema: eski içerik + migration, fonksiyonlar tetikleyicilerden önce), `package.json` (`"test:db": "bash scripts/test-db.sh"`)

**Interfaces:**
- Produces (SQL, `public` şeması, hepsi `security definer set search_path = public`):
  - `consume_ai_quota() returns boolean` — `auth.uid()` null → false; `ai_usage(user_id uuid, day date, count int, primary key(user_id, day))` upsert +1; limit `coalesce((auth.jwt()->>'is_anonymous')::boolean, false)` ise 10 değilse 60; `count <= limit`.
  - `award_xp(p_source text, p_ref_id text) returns table(xp int, level int, streak int, awarded int)` — kaynak/miktar: `mission` 50 (ref = sahibine ait `retrieval_sessions.id`, `status='completed'`), `explorer` 100 (ref = sahibine ait `user_exploration.country_code`, `is_explored`), `writing` 30 (ref = sahibine ait `mission_logs.id`); bilinmeyen kaynak/sahiplik yok → exception. `xp_events(id, user_id, source, ref_id, amount, created_at, unique(user_id, source, ref_id))` ile tekrar engeli; günlük toplam 1000'i aşan kısım kırpılır; `awarded>0` ise profil `xp`, `level=floor(xp/500)+1`, streak (son aktif gün dün → +1, bugün → aynı, diğer → 1), `last_active_date=current_date`.
  - `handle_new_user()` + `on_auth_user_created` tetikleyicisi (`auth.users` insert → `profiles(id)` on conflict do nothing); mevcut kullanıcılar için backfill.
- Diğer migration içeriği:
  - `profiles`: `display_name text`, `last_active_date date` ekle; eski `"Profiles are managed by owners"` politikası drop; `select own` + `update own` politikaları; `revoke insert, update, delete on profiles from anon, authenticated; grant update (display_name, current_language) on profiles to authenticated`.
  - Eski `tr_xp_exploration`, `tr_xp_conversation`, `tr_xp_mission`, `tr_xp_retrieval` ve `add_xp_to_profile()` drop.
  - `learning_goals(id uuid pk default gen_random_uuid(), user_id uuid default auth.uid() references auth.users on delete cascade, title text not null, category text, target text, progress int default 0 check (progress between 0 and 100), created_at timestamptz default now())`, `user_vocabulary(id, user_id, word text not null, language text default 'English', meaning text, created_at)`, `saved_readings(id, user_id, title text, story text, translations jsonb, difficulty text, language text, created_at)` — `create table if not exists`, RLS + `for all using (auth.uid() = user_id) with check (auth.uid() = user_id)`.
  - Kullanıcı tablolarında (`retrieval_sessions`, `retrieval_logs`, `mission_logs`, `test_results`, `user_exploration`, `conversations`, `game_stats` + yeni üçü) `user_id set default auth.uid()`.
  - `retrieval_sessions`: `scenario_title text` ekle (AI üretimi senaryoların uuid'si yok).
  - `retrieval_scenarios`: `anon` için de select politikası.
  - `xp_events` ve `ai_usage`: RLS açık; `xp_events` için yalnızca `select own`; `ai_usage` için politika yok.
  - `grant execute on function award_xp(text,text), consume_ai_quota() to authenticated`; `revoke ... from anon, public`.
- `supabase/tests/auth_stub.sql`: yerel test için `auth` şeması, `auth.users(id uuid pk, is_anonymous bool default false)`, `auth.uid()` (`current_setting('test.uid', true)::uuid`), `auth.jwt()` (`jsonb_build_object('is_anonymous', current_setting('test.anon', true)::boolean)`), `anon`/`authenticated` rolleri.
- `scripts/test-db.sh`: `/usr/lib/postgresql/16/bin` ile geçici dizinde `initdb` + `pg_ctl start` (port 54329), stub → eski `supabase_schema.sql`'in git'teki ilk hali (`git show 08ecf35:supabase_schema.sql`, canlı DB'yi taklit eder; içindeki tetikleyici-sıra hatası nedeniyle `-v ON_ERROR_STOP=0`) → migration (**iki kez**, `ON_ERROR_STOP=1`) → test dosyası; sonra temiz kurulum: stub → yeni `supabase_schema.sql` (`ON_ERROR_STOP=1`); her zaman `pg_ctl stop`.

- [ ] **Step 1: Failing SQL testleri** (`foundation.test.sql`; her kontrol `do $$ ... assert ...; $$`, kullanıcı `set local role authenticated; set local test.uid = '...'` ile taklit):
  - kullanıcı `update profiles set tokens = 9999` → permission denied (yakala, assert)
  - kullanıcı `update profiles set display_name = 'Ege'` → başarılı
  - `auth.users`'a insert → `profiles` satırı oluştu, xp 0
  - completed `retrieval_sessions` için `award_xp('mission', id)` → awarded 50, xp 50, level 1, streak 1
  - aynı çağrı ikinci kez → awarded 0, xp hâlâ 50
  - başka kullanıcının session id'si → exception
  - `xp_events`'e 980 puanlık bugünkü kayıt eklendikten sonra `award_xp('explorer', ...)` → awarded 20
  - anonim (`test.anon=true`) için `consume_ai_quota()` 10 kez true, 11. false; kayıtlı için 60. true, 61. false
  - kullanıcı `retrieval_logs`'a `user_id` vermeden insert → başarılı (default `auth.uid()`)
- [ ] **Step 2:** `npm run test:db` → FAIL (migration yok).
- [ ] **Step 3:** Migration, stub, script ve güncel `supabase_schema.sql`'i yaz.
- [ ] **Step 4:** `npm run test:db` → tüm assert'ler geçer, migration iki kez hatasız, temiz kurulum hatasız.
- [ ] **Step 5: Commit** — `feat(db): idempotent foundation migration with server-side XP and AI quota`

### Task 5: İstemci oturum, AI ve XP yardımcıları

**Files:**
- Create: `src/lib/session.ts`, `src/lib/aiClient.ts`, `src/lib/xp.ts`
- Test: `src/lib/aiClient.test.ts`, `src/lib/xp.test.ts`

**Interfaces:**
- Consumes: `supabase` (`src/supabaseClient.js`), Task 1 `TaskName` (tip olarak `import type` ile `../../server/ai/tasks.js`'ten), Task 4 RPC'leri.
- Produces:
  ```ts
  // session.ts
  export async function ensureSession(): Promise<Session>; // getSession() varsa onu; yoksa signInAnonymously()
  export function isGuest(session: Session | null): boolean; // !session || session.user.is_anonymous === true
  // aiClient.ts
  export type AiErrorCode = 'auth' | 'invalid' | 'quota' | 'upstream' | 'network';
  export class AiError extends Error { constructor(public code: AiErrorCode, message: string) }
  export async function callAi<T>(task: TaskName, params: object, fetchImpl?: typeof fetch): Promise<T>; // POST /api/ai, Authorization: Bearer access_token
  // xp.ts
  export type XpSource = 'mission' | 'explorer' | 'writing';
  export interface XpResult { xp: number; level: number; streak: number; awarded: number }
  export async function awardXp(source: XpSource, refId: string): Promise<XpResult | null>; // rpc('award_xp',{p_source,p_ref_id}); hata → console.error + null
  ```
- Kullanıcıya gösterilecek mesajlar (`AiError.message`): quota+misafir → "You've used today's free AI turns. Create a free account to get more."; quota+kayıtlı → "You've reached today's AI limit. Come back tomorrow!"; network → "Can't reach PolyGo right now. Check your connection and try again."; upstream → sunucunun mesajı.

- [ ] **Step 1: Failing testler** (`vi.mock('../supabaseClient')`):
  ```ts
  it('signs in anonymously when there is no session');
  it('maps ensureSession failure to AiError network', async () => { /* signInAnonymously reject → rejects.toMatchObject({ code: 'network' }) */ });
  it('sends bearer token and returns data');
  it('maps 429 to quota with guest wording when anonymous');
  it('maps fetch rejection to network');
  it('awardXp returns first row of rpc result');
  it('awardXp returns null on rpc error');
  ```
- [ ] **Step 2:** FAIL doğrula. **Step 3:** yaz. **Step 4:** PASS + lint.
- [ ] **Step 5: Commit** — `feat(client): session, AI client and XP helpers`

### Task 6: Görünümleri yeni AI/XP katmanına taşı

**Files:**
- Modify: `src/views/PracticeTestsView.tsx`, `src/views/WorldExplorerView.tsx`, `src/views/VocabularyView.tsx`, `src/App.tsx`, `package.json` (`@google/genai`, `express`, `dotenv`, `@types/express` kaldır)
- Create: `src/components/AiErrorNotice.tsx`

**Interfaces:**
- Consumes: Task 5 `callAi`, `AiError`, `awardXp`, `XpResult`, `ensureSession`.
- Produces: App'te `applyXpResult(result: XpResult | null): void` (stats'ı sunucu sonucuyla değiştirir; `awarded>0` → Poly kutlaması, seviye artışı → `levelUp`); `updateStatsWithXP` prop'unun yerine `onXp: (r: XpResult | null) => void` geçer. `AiErrorNotice({ error: AiError, onRetry(): void, onCreateAccount?(): void })`.
- Davranış:
  - Pratik testi: `callAi('practice-test', …)`; hata → sahte "Error generating…" soruları yerine `AiErrorNotice`.
  - Görev başlangıcı: önce `ensureSession()`, sonra `retrieval_sessions` insert (`scenario_id` yalnızca uuid ise, `scenario_title` her zaman). Tur: `callAi('mission-turn', …)` → `reply`, `feedback`, `hints`; tur XP'si yalnızca ekranda gösterilir. Son tur → session `status='completed'` → `awardXp('mission', sessionId)` → `onXp`.
  - Yazma görevi: `mission_logs` insert `.select().single()` → `awardXp('writing', id)`.
  - Explorer: `callAi('explorer-article', …)`; quiz ≥%60 → `user_exploration` upsert → `awardXp('explorer', code)`.
  - Kelimeler: `callAi('vocab-reading', …)`.
  - App: `profiles` insert kodu silinir (tetikleyici yapar); `profiles.update` XP yazımı silinir.

- [ ] **Step 1:** Değişiklikleri yap.
- [ ] **Step 2: Doğrula** — `grep -rn "GoogleGenAI\|GEMINI_API_KEY\|process.env" src` → boş; `npm run build` → başarılı ve `grep -l "generativelanguage" dist/assets/*.js` → boş; `npm test` + `npm run lint` temiz.
- [ ] **Step 3: Commit** — `refactor(views): route AI through /api/ai and XP through award_xp`

### Task 7: Gerçek URL'ler

**Files:**
- Modify: `package.json` (`react-router`), `src/main.tsx`, `src/App.tsx`, `src/types.ts`
- Create: `src/routes.ts`, `src/views/NotFoundView.tsx`, `src/components/RequireSession.tsx`
- Test: `src/routes.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // types.ts: View tipi tek kaynak (App'teki kopya silinir)
  export const VIEW_PATHS: Record<View, string>; // home '/', browse '/tutors', auth '/auth', dashboard '/dashboard', 'practice-tests' '/missions', vocabulary '/vocabulary', pricing '/pricing', packages '/packages', gifts '/gifts', about '/about', contact '/contact', explorer '/explorer'
  export const VIEW_TITLES: Record<View, string>; // "Missions · PolyGo" biçimi; home → "PolyGo — Speak it. Play it. Level up."
  export function viewForPath(pathname: string): View | null;
  // RequireSession: oturum yoksa <Navigate to={`/auth?next=${encodeURIComponent(path)}`} replace/>; anonim oturuma izin verir
  ```
- App: `navigate(view)` → `routerNavigate(VIEW_PATHS[view])` + menüyü kapat + `scrollTo(0,0)`; `view` artık `viewForPath(location.pathname)`'ten türetilir; `document.title` güncellenir; `*` → `NotFoundView` (Poly + "Back home").
- `dashboard` ve `vocabulary` `RequireSession` içinde.

- [ ] **Step 1: Failing testler:** her `View` için `viewForPath(VIEW_PATHS[v]) === v`; `viewForPath('/missions/')` → `'practice-tests'`; `viewForPath('/nope')` → `null`; tüm yollar benzersiz.
- [ ] **Step 2:** FAIL. **Step 3:** yaz. **Step 4:** PASS, lint, build.
- [ ] **Step 5: Commit** — `feat(routing): real URLs with react-router, 404 page, auth redirect`

### Task 8: Giriş akışı, menü kırılmaları ve temizlik

**Files:**
- Modify: `src/supabaseClient.js`, `src/views/AuthView.tsx`, `src/App.tsx`, `src/lib/validation.ts`
- Delete: `public/auth-callback.html`, `src/services/rateLimiter.js`, `src/services/authSecurity.js`
- Create: `scripts/smoke.mjs`
- Test: `src/lib/validation.test.ts`

**Interfaces:**
- Consumes: Task 5 `isGuest`; Task 7 `VIEW_PATHS`.
- Produces:
  ```ts
  export function validateAuthForm(mode: 'signin' | 'signup', email: string, password: string): string | null; // signin: yalnızca e-posta biçimi + boş olmayan şifre; signup: validatePassword kuralları
  export async function signInWithGoogle(): Promise<void>; // anonim oturum varsa linkIdentity({provider:'google', options:{redirectTo}}), yoksa signInWithOAuth; redirectTo = origin + (next ?? '/dashboard'); popup yok
  ```
- AuthView: kayıtta oturum anonimse `auth.updateUser({ email, password, data: { full_name } })`, değilse `signUp`; kayıt sonrası zorunlu signOut kalkar (e-posta onayı açıksa mesaj gösterilir); girişten sonra `?next` yoluna gider. `postMessage` dinleyicileri (App + AuthView) silinir. App'teki auth `useEffect` bağımlılığı `[]`.
- Menü: masaüstü bağlantılar ve hesap alanı `hidden xl:flex`; hamburger ve mobil menü `xl:hidden`; misafir (anonim) hesap alanında "Log in" + "Save progress" gösterir. Hamburger butonuna `aria-label="Open menu"`/`"Close menu"` ve `aria-expanded`.
- `scripts/smoke.mjs` (Playwright, `vite preview --port 4173`'e karşı): `/`, `/missions`, `/explorer`, `/pricing`, `/about`, `/nope` açılır ve sayfa yenilemesinde aynı içerik kalır; `/dashboard` → `/auth?next=%2Fdashboard`; 800, 1100, 1300 px genişlikte "Missions"a giden görünür bir menü yolu var (doğrudan bağlantı ya da hamburger açılınca); konsolda yakalanmamış hata yok. Supabase erişilemezken de geçmeli.

- [ ] **Step 1: Failing testler:**
  ```ts
  it('signin accepts an old weak password', () => { expect(validateAuthForm('signin', 'a@b.co', 'abc')).toBeNull(); });
  it('signup enforces password rules', () => { expect(validateAuthForm('signup', 'a@b.co', 'abc')).not.toBeNull(); });
  it('rejects malformed email in both modes');
  ```
- [ ] **Step 2:** FAIL. **Step 3:** yaz, dosyaları sil, menüyü düzelt, smoke script'i yaz.
- [ ] **Step 4:** `npm test`, lint, build; `npm run preview -- --port 4173 &` sonra `node scripts/smoke.mjs` → "smoke: all checks passed".
- [ ] **Step 5: Commit** — `fix(auth,nav): redirect OAuth with guest linking, signin validation, nav breakpoints`

### Task 9: Belgeler ve kullanıcı kontrol listesi

**Files:**
- Modify: `README.md` (kurulum, env değişkenleri, `npm test`/`test:db`, gerçek özellik listesi; reCAPTCHA iddiası çıkar), `docs/superpowers/specs/...` gerekmez
- Create: `docs/setup/phase1-checklist.md`

- [ ] **Step 1:** Kontrol listesi: (1) Supabase projesini geri aç/yeni kur; (2) SQL Editor'da `supabase/migrations/20261225000000_foundation.sql`; (3) Auth → Providers → Anonymous sign-ins açık; Auth → "Allow manual linking" açık; (4) Auth → URL Configuration: `https://polygoapp.com/**`, `https://www.polygoapp.com/**`, `https://*-ege-kayas-projects-77206d3c.vercel.app/**`; (5) Google AI Studio'da eski anahtarı sil, yenisini oluştur; (6) Vercel → Env: `GEMINI_API_KEY` (Production+Preview), eski `VITE_GEMINI_API_KEY`'i sil; (7) önizlemede deneme adımları.
- [ ] **Step 2:** Tüm doğrulamalar: `npm test && npm run test:db && npm run lint && npm run build && node scripts/smoke.mjs`.
- [ ] **Step 3: Commit + push** — `docs: phase 1 setup checklist and README`; `git push`; PR açıklamasını Faz 1'i kapsayacak şekilde güncelle.
