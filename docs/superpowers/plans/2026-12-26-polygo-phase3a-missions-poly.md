# PolyGo Faz 3a — Görevler ve Poly: Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Görevler ekranını adreslere göre parçalara ayırmak: tek bir seçme ekranı, `/missions/<id>` adresinde sekmede saklanan bir konuşma ve test sekmesi. Poly'yi SVG olarak yeniden çizip her ekranda sayfanın içine almak.

**Architecture:**
- Görev mantığı saf modüllerde, `src/missions/` altında, Vitest ile test edilir:
  - `filters.ts`: senaryo eşleme, filtreleme, "Next mission" seçimi.
  - `store.ts`: `sessionStorage` kaydı.
  - `keys.ts`: Enter kuralı.
- Ekranlar `src/views/missions/` altında:
  - `MissionsPage`: sekmeler.
  - `MissionPicker`: seçme ekranı.
  - `MissionChat`: başlatma, sürdürme ve konuşma.
  - `MissionComplete`: görev sonu.
  - `PracticeTests`: test akışı.
- Poly `src/ui/Poly.tsx`'te SVG olarak çizilir. Seviye rengi, ruh hali ve cümle seçimi `src/ui/poly.ts` ve `src/ui/polyLines.ts` içinde saf fonksiyonlardır.
- React katmanı build, lint ve smoke ile doğrulanır.
- Smoke testi sahte oturum, sahte REST ve sahte `/api/ai` cevaplarıyla çalışır.

**Tech Stack:** React 19, react-router 7 (`useParams`, `useSearchParams`), Tailwind v4 tokenları, Vitest 5 (node ortamı, DOM kütüphanesi yok), Playwright (önceden kurulu).

**Spec:** `docs/superpowers/specs/2026-12-26-polygo-phase3a-missions-poly-design.md` (mockup: `docs/design/2026-12-26-phase3a-missions-mockup.html`)

## Global Constraints

- **Veritabanı:** değişiklik yok. Kullanılan tablolar ve çağrılar aynı kalır:
  - `retrieval_scenarios`, `retrieval_sessions`, `retrieval_logs`, `test_results`;
  - `callAi('mission-turn' | 'mission-scenarios' | 'practice-test', …)`;
  - `awardXp('mission', sessionId)`.
  - Prompt'lar ve kota (misafir 10, hesap 60) değişmez.
- **XP:** ekranda yalnızca sunucu XP'si görünür. Kart ve şerit metni "+50 XP". Görev sonunda `XpResult.awarded` gösterilir.
- **Konuşma:** görev 7 tur sürer (`MISSION_TURNS = 7`). AI'a son en fazla 20 mesaj gider, her biri en fazla 1000 karakter; senaryo adı en fazla 120 karakter.
- **Saklama anahtarları:**
  - `localStorage`: `polygo:mission-filters`.
  - `sessionStorage`: `polygo:mission:v1`, `polygo:ai-scenarios:v1` (en fazla 30), `polygo:completed-missions:v1`.
- **Varsayılan filtre:** `{ language: 'English', level: 'A1', track: 'daily', role: null }`.
- **Tasarım:** Faz 2 tokenları ve `src/ui` bileşenleri kullanılır.
  - Bileşenlerde ham hex yazılmaz. İstisnalar: `tokens.ts` ve SVG.
  - Pop (pembe) zemin üstünde beyaz metin yasak.
  - Dokunma hedefi en az 44 px.
  - `:focus-visible` görünür olmalı.
  - `prefers-reduced-motion` açıkken Poly oynamaz.
- **Arayüz metni** İngilizce. Spec'teki metinler birebir kullanılır.
- **Poly:** ekrana sabitlenmiş (`position: fixed`) Poly hiçbir sayfada olmaz. Her Poly SVG'si `data-poly` özniteliği taşır. Logo (`PolyMark`) her seviyede yeşil kalır.
- **Diğer ekranlar:** Explorer, Kelimeler ve Dashboard düzeni değişmez; yalnızca sabit Poly kalkar ve üste `PolyTip` gelir.
- **Görev sonu kontrolü:** her görevin sonunda `npm test`, `npm run lint` ve `npm run build` temiz geçmeli. Smoke'a dokunan görevlerde `vite preview --port 4173` açıkken `npm run smoke` da temiz geçmeli.

## Review Focus

1. **Bozuk ya da eski sürüm görev kaydı:** `readMission` `null` döner ve kaydı siler; `/missions/<id>` yeni görev başlatır, uygulama çökmez. (Task 2 birim testleri, Task 5 smoke adımı 7.)
2. **Kota görevin ortasında biterse:** `/api/ai` 429 döndürür, kotaya özel mesaj görünür. Yenilemeden sonra konuşma ve bekleyen mesaj durur. (Task 5 smoke adımı 5.)
3. **Çift gönderim:** "Send" butonuna çift tıklamak ve basılı tutulan Enter tek bir `/api/ai` çağrısı yapar. (Task 2 `enterAction` testi, Task 5 smoke adımı 4.)
4. **Silinmiş ya da bilinmeyen senaryo adresi:** seçme ekranına `replace` ile dönülür ve bilgi bildirimi gösterilir. (Task 5 smoke adımı 6.)
5. **Çok uzun başlık:** 375 px'te konuşma şeridi ve kartlar taşmaz. (Task 5 ve Task 6 smoke'taki `fitsPhone` kontrolleri; sahte veride 90 karakterlik bir başlık var.)

---

### Task 1: Senaryo eşleme ve filtreler

**Files:**
- Create: `src/missions/filters.ts`, `src/missions/filters.test.ts`

**Interfaces:**
- Consumes: `toCefr`, `Cefr` (`src/lib/levels.ts`).
- Produces:
  - `type Track = 'daily' | 'work'`
  - `interface MissionScenario { id: string; title: string; description: string; task?: string; level: Cefr; track: Track; role?: string; category?: string; isAi?: boolean }`
  - `interface MissionFilters { language: string; level: Cefr; track: Track; role: string | null }`
  - `DEFAULT_FILTERS: MissionFilters`
  - `toScenario(row: Record<string, unknown>): MissionScenario | null`
  - `rolesFor(list: MissionScenario[]): string[]`
  - `resolveRole(list: MissionScenario[], f: MissionFilters): string | null`
  - `filterScenarios(db: MissionScenario[], ai: MissionScenario[], f: MissionFilters): MissionScenario[]`
  - `nextMission(list: MissionScenario[], completed: ReadonlySet<string>, currentId: string): MissionScenario | null`
  - `readFilters(storage: Storage | null): MissionFilters`
  - `writeFilters(storage: Storage | null, f: MissionFilters): void`

- [ ] **Step 1: Testleri yaz.** Dosyada bellek içi sahte bir `Storage` sınıfı olsun.
  - `toScenario({ id:'u1', title:'Ordering Coffee', description:'d', difficulty:'A1', path:'Direct', category:'Social' })` sonucu `track: 'daily'`, `level: 'A1'`, `role` yok.
  - `path: 'Job', role: 'Executive Chef'` → `track: 'work'`.
  - `difficulty: 'Intermediate'` → `'B1'`.
  - Başlığı olmayan satır → `null`.
  - `rolesFor` yalnızca `work` senaryolarının rollerini benzersiz ve alfabetik döndürür. `resolveRole` `f.role` null ise ilk rolü, `track` daily ise `null` döndürür.
  - `filterScenarios`:
    - seviye ve track eşleşir;
    - work'te rol eşleşir;
    - AI senaryoları en üstte gelir; veritabanı senaryoları başlığa göre sıralıdır;
    - eşleşme yoksa `[]`.
  - `nextMission`:
    - `currentId`'yi ve `completed` içindekileri atlar, listedeki ilk uygun senaryoyu döndürür;
    - uygun senaryo yoksa `null`.
  - `readFilters`:
    - `null` storage, bozuk JSON veya tanımsız seviye → `DEFAULT_FILTERS`;
    - geçerli bir kayıt geri okunur;
    - `writeFilters` ve `readFilters` gidiş-dönüşü aynı değeri verir;
    - `setItem` hata fırlatırsa çökmez.
- [ ] **Step 2: Çalıştır.** `npx vitest run src/missions/filters.test.ts` → FAIL (modül yok).
- [ ] **Step 3: `src/missions/filters.ts`'i yaz.**
  - Seviye `toCefr(row.difficulty)`.
  - `path`, küçük harfe çevrildikten sonra `'job'` ise `work`, değilse `daily`.
  - Storage çağrıları `try/catch` içinde.
- [ ] **Step 4: Çalıştır.** Aynı komut → PASS. `npm test` → hepsi geçer.
- [ ] **Step 5: Commit.** `feat(missions): scenario mapping, filters and next mission`

### Task 2: Görev kaydı ve Enter kuralı

**Files:**
- Create: `src/missions/store.ts`, `src/missions/store.test.ts`, `src/missions/keys.ts`, `src/missions/keys.test.ts`

**Interfaces:**
- Consumes: `MissionScenario` (Task 1), `XpResult` (`src/lib/xp.ts`).
- Produces (`store.ts`):
  - `MISSION_TURNS = 7`
  - `interface MissionTurn { role: 'user' | 'ai'; content: string; feedback?: string }`
  - `interface MissionResult extends XpResult { leveledUp: boolean }`
  - `interface MissionRecord { version: 1; scenario: MissionScenario; language: string; sessionId: string | null; turns: MissionTurn[]; turnsLeft: number; suggestions: string[]; pendingMessage: string | null; status: 'active' | 'complete'; result: MissionResult | null }`
  - `newRecord(scenario: MissionScenario, language: string, sessionId: string | null): MissionRecord`
  - `readMission(storage: Storage | null): MissionRecord | null`
  - `writeMission(storage: Storage | null, r: MissionRecord): void`
  - `clearMission(storage: Storage | null): void`
  - `readAiScenarios(storage: Storage | null): MissionScenario[]`
  - `addAiScenarios(storage: Storage | null, list: MissionScenario[]): MissionScenario[]`
  - `readCompleted(storage: Storage | null): Set<string>`
  - `markCompleted(storage: Storage | null, id: string): void`
  - `sessionStore(): Storage | null`
  - `localStore(): Storage | null`
- Produces (`keys.ts`):
  - `type EnterAction = 'send' | 'block' | 'native'`
  - `enterAction(e: { key: string; shiftKey: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean; isComposing: boolean; keyCode: number; repeat: boolean }): EnterAction`

- [ ] **Step 1: Testleri yaz.**
  - `newRecord` → `turnsLeft: 7`, `turns: []`, `status: 'active'`, `result: null`.
  - `writeMission` + `readMission` gidiş-dönüşü aynı kaydı verir.
  - `readMission` şu durumlarda `null` döner ve anahtarı siler:
    - bozuk JSON;
    - `version: 2`;
    - `scenario.id` eksik;
    - `turns` dizi değil;
    - `turnsLeft` 0–7 dışında.
  - `addAiScenarios` en yenileri başa koyar ve en fazla 30 tutar.
  - `markCompleted('a')` sonrası `readCompleted` `'a'` içerir.
  - `getItem` veya `setItem` hata fırlatan storage ile hiçbir fonksiyon çökmez.
  - `enterAction`:
    - Enter → `'send'`;
    - Shift+Enter → `'native'`;
    - Ctrl, Meta veya Alt+Enter → `'native'`;
    - `isComposing: true` → `'block'`;
    - `keyCode: 229` → `'block'`;
    - `repeat: true` → `'block'`;
    - `key: 'a'` → `'native'`.
- [ ] **Step 2: Çalıştır.** `npx vitest run src/missions` → FAIL.
- [ ] **Step 3: `store.ts` ve `keys.ts`'i yaz.** Kayıt doğrulaması el yazısı tip kontrolleriyle yapılır; bağımlılık eklenmez. `sessionStore()` ve `localStore()`, `window` yoksa veya erişim hata verirse `null` döner.
- [ ] **Step 4: Çalıştır.** → PASS. `npm test` temiz.
- [ ] **Step 5: Commit.** `feat(missions): tab-scoped mission record and enter rule`

### Task 3: Poly SVG, seviye renkleri ve cümleler

**Files:**
- Create: `src/ui/poly.ts`, `src/ui/poly.test.ts`, `src/ui/polyLines.ts`, `src/ui/Poly.tsx`, `src/ui/PolyTip.tsx`
- Modify: `src/ui/tokens.ts` (`POLY_SKINS`), `src/ui/index.ts` (dışa aktarım)

**Interfaces:**
- Produces:
  - `type PolySkinName = 'grey' | 'green' | 'blue' | 'purple' | 'orange' | 'gold'`
  - `POLY_SKINS: Record<PolySkinName, string>` (`tokens.ts`): grey `#9CA3AF`, green `#22C55E`, blue `#3B82F6`, purple `#A855F7`, orange `#F97316`, gold `#FACC15`
  - `type PolyMood = 'idle' | 'thinking' | 'happy' | 'gentle' | 'celebrate'`
  - `polySkin(level: number): PolySkinName` (`poly.ts`)
  - `moodForTurn(xp: unknown): 'happy' | 'gentle'` (`poly.ts`)
  - `POLY_LINES: Record<PolyMood, string[]>` (`polyLines.ts`)
  - `polyLine(mood: PolyMood, seed: number): string` (`polyLines.ts`)
  - `<Poly level mood? variant? size? label? className? />` (`Poly.tsx`):
    - `variant: 'head' | 'full'`, varsayılan `'head'`; `size` varsayılan 64.
    - Kök `<svg data-poly …>`.
    - `label` yoksa `aria-hidden="true"`; varsa `role="img"` ve `aria-label`.
  - `<PolyTip level>{children}</PolyTip>` (`PolyTip.tsx`): `Card` tonunda (`win-soft`) bir şerit; solda 48 px baş Poly, sağda tek satır metin.

- [ ] **Step 1: Testleri yaz** (`poly.test.ts`).
  - `polySkin`: 1 ve 2 → `grey`; 3 ve 4 → `green`; 5 → `blue`; 7 → `purple`; 9 → `orange`; 11 ve 40 → `gold`; 0, -3 ve `NaN` → `grey`.
  - `moodForTurn`: 20 ve 30 → `happy`; 19, 0, `undefined` ve `'x'` → `gentle`.
  - `polyLine`:
    - aynı `(mood, seed)` hep aynı cümleyi verir;
    - negatif seed çalışır;
    - her mood için en az 4 cümle var ve her cümle en fazla 80 karakter;
    - `'gentle'` listesinde "Let's try that again." var.
- [ ] **Step 2: Çalıştır.** `npx vitest run src/ui/poly.test.ts` → FAIL.
- [ ] **Step 3: `poly.ts`, `polyLines.ts` ve `tokens.ts` eklemesini yaz.** Cümleler kısa, sıcak ve İngilizce olsun.
- [ ] **Step 4: Çalıştır.** → PASS.
- [ ] **Step 5: `Poly.tsx`'i çiz.**
  - **Baş:** `PolyMark` geometrisini kullan; deri rengi `POLY_SKINS[polySkin(level)]`.
  - **Tam boy:** mockup'taki gövde, dört ayak ve kıvrık kuyruk eklenir (`viewBox 0 0 110 132`).
  - **Ruh halleri:**
    - `thinking`: göz bebekleri 2 birim yukarı kayar, sağda üç nokta.
    - `happy`: ağız daha geniş.
    - `gentle`: kafa −6° eğik.
    - `celebrate`: üç sarı yıldız.
  - **Hareket:** `motion` ile; `useReducedMotion()` true ise sabit kalır.
  - **`PolyTip.tsx`:** spec'teki düzende yaz.
- [ ] **Step 6: Kontrol et.** `npm run lint && npm run build` → temiz.
- [ ] **Step 7: Commit.** `feat(ui): svg Poly with level skins, moods and lines`

### Task 4: Ekrana sabitlenmiş Poly'yi kaldır, PolyTip ekle

**Files:**
- Modify: `src/App.tsx`, `src/views/WorldExplorerView.tsx`, `src/views/VocabularyView.tsx`, `src/views/DashboardView.tsx`, `scripts/smoke.mjs`
- Delete: `src/components/PolyCompanion.tsx`

**Interfaces:**
- Consumes: `Poly`, `PolyTip` (Task 3).
- Produces: `App` içinde `stats: { xp: number; level: number; streak: number }` ve `applyXpResult(r: XpResult | null)`. Task 5 ve Task 6 `stats` ile `onXp={applyXpResult}` alır.

- [ ] **Step 1: Smoke'a kontrol ekle (RED).** "no page shows a fixed Poly": `/`, `/missions`, `/explorer`, `/pricing` ve sahte oturumla `/vocabulary`, `/dashboard` için her `[data-poly]` öğesinin kendisinde ve atalarında `getComputedStyle().position !== 'fixed'`. Ayrıca `/explorer`'da en az bir `[data-poly]` bulunmalı. Bugünkü Poly SVG değil, bu yüzden Explorer kontrolü kırmızı olur.
- [ ] **Step 2: Çalıştır.** `npm run build && npm run smoke` → bu kontrol ✗.
- [ ] **Step 3: `App.tsx`'i sadeleştir.**
  - `PolyCompanion`, `isAiProcessing`, `polyStatus`, `isPolyCelebrating` kalkar.
  - `retrievalStats` yerine `stats` gelir (yalnızca `xp`, `level`, `streak`).
  - `VocabularyView`'dan `setIsAiProcessing` özelliği kalkar.
  - `PracticeTestsView`'a geçen Poly özellikleri kalkar; görünüm Task 6'ya kadar çalışmaya devam etmeli (gereken yerde boş fonksiyon geç).
- [ ] **Step 4: Üç ekrana `PolyTip` ekle.** Sayfa başlığının altına, spec'teki cümlelerle:
  - Explorer: "Pick a country and read a short story about it."
  - Kelimeler: "Save words you meet, then ask me for a reading."
  - Dashboard: "Day {streak} of your streak. Keep it going!" (`streak` profil satırından; 0 ise "Start your streak today!").
  - Poly'nin seviyesi `stats.level`'dan.
- [ ] **Step 5: Çalıştır.** `npm run build && npm run smoke` → hepsi ✓. `npm test`, `npm run lint` → temiz.
- [ ] **Step 6: Commit.** `refactor(poly): Poly lives in the page, no floating mascot`

### Task 5: Konuşma ekranı (`/missions/:missionId`)

**Files:**
- Create: `src/missions/start.ts`, `src/views/missions/MissionChat.tsx`, `src/views/missions/MissionComplete.tsx`
- Modify: `src/routes.ts`, `src/routes.test.ts`, `src/App.tsx`, `scripts/smoke.mjs`

**Interfaces:**
- Consumes:
  - Task 1: `toScenario`, `readFilters`, `nextMission`, `MissionScenario`.
  - Task 2: kayıt fonksiyonları, `enterAction`.
  - Task 3: `Poly`, `polyLine`, `moodForTurn`.
  - Task 4: `stats` ve `applyXpResult`.
  - Diğer: `callAi`, `AiError`, `AiErrorNotice`, `ensureSession`, `awardXp`, `useToast`, `useConfirm`.
- Produces:
  - `pageOwnsTitle(pathname: string): boolean` (`routes.ts`): `/missions/<bir parça>` için true.
  - `viewForPath('/missions/abc')` → `'practice-tests'`.
  - `startMission(scenario: MissionScenario, language: string): Promise<MissionRecord>` (`start.ts`): `ensureSession` çağırır, ardından `retrieval_sessions` satırı ekler. `scenario_id` yalnızca uuid ise eklenir; satır `scenario_title` ve `turns_remaining: 7` alır. Hata durumunda fırlatır.
  - `findScenario(id: string): Promise<MissionScenario | null>` (`start.ts`):
    - `ai-` ile başlayan id'ler `readAiScenarios` içinde aranır.
    - Diğerleri için `from('retrieval_scenarios').select('*').eq('id', id).limit(1)` çalıştırılır ve `[0]` alınır.
  - `<MissionChat stats onXp />`, `<MissionComplete record stats onNext onBack onRetryXp />`.

- [ ] **Step 1: Rota testleri yaz (RED).** `routes.test.ts`'e şunlar:
  - `viewForPath('/missions/11111111-1111-4111-8111-111111111111')` → `'practice-tests'`;
  - `viewForPath('/missions/a/b')` → `null`;
  - `pageOwnsTitle('/missions/x')` → true;
  - `pageOwnsTitle('/missions')` → false.
  `npx vitest run src/routes.test.ts` → FAIL.
- [ ] **Step 2: `routes.ts`'i güncelle.**
  - `App` sayfa başlığını `pageOwnsTitle` true ise yazmaz.
  - `/missions/:missionId` rotası `MissionChat` gösterir.
  - Menüdeki "Missions" `NavLink`'i `end` almaz, böylece alt adreslerde de seçili görünür.
  - Testler → PASS.
- [ ] **Step 3: Smoke'a görev akışını ekle (RED).**
  - `signedInPage(rest, ai)` imzası genişler: `ai(task, params)` → `{ status, body }`. `/api/ai` POST çağrıları bu fonksiyona gider ve `aiCalls` listesine yazılır.
  - Sahte veri:
    - senaryo `11111111-1111-4111-8111-111111111111` ("Allergy at table 4", B1, Job, Executive Chef);
    - 90 karakterlik başlığı olan ikinci bir senaryo;
    - `POST retrieval_sessions` → `{ id: 'sess-1' }`;
    - `POST award_xp` → `[{ xp: 1284, level: 3, streak: 4, awarded: 50 }]`.
  - Kontroller (1280 px):
    1. `/missions/<uuid>` açılır. Başlık "Allergy at table 4", "TURN 1 / 7", "You start!" metni görünür; sayfa başlığı "Allergy at table 4 · PolyGo".
    2. "Your reply (English)" alanına yazılıp Enter'a basılır. AI cevabı (`data: { reply:'R1', feedback:'Good', xp:25, hints:['H1','H2'] }`), "TURN 2 / 7" ve "H1" önerisi görünür.
    3. Sayfa yenilenir; "R1" ve "TURN 2 / 7" hâlâ görünür.
    4. "Send" butonuna çift tıklanır → `aiCalls` yalnızca 1 artar. `isComposing: true` olan bir Enter `keydown` olayı gönderilir → hiç artmaz.
    5. `/api/ai` 429 döndürür → "You've used today's AI turns. Your mission is saved, come back tomorrow." görünür. Yenilemeden sonra konuşma durur.
    6. `/missions/22222222-2222-4222-8222-222222222222` (REST `[]` döndürür) ve `/missions/ai-nope` → adres `/missions`, "That mission isn't available any more. Pick another one." bildirimi.
    7. `polygo:mission:v1` değeri `'{bad'` yapılıp `/missions/<uuid>` açılır → yeni görev başlar ("TURN 1 / 7"), sayfa hatası yok.
    8. Kayıt `turnsLeft: 1` ile hazırlanır, son mesaj gönderilir → "MISSION COMPLETE" ve "+50 XP".
    9. 375 px'te 90 karakterlik başlıklı görev: `scrollWidth <= innerWidth`.
  - Çalıştır: `npm run build && npm run smoke` → bu kontroller ✗.
- [ ] **Step 4: `start.ts` ve `MissionChat.tsx`'i yaz.**
  - **Açılış:** spec §4'teki üç kural (sürdür / onay ile başka görev / yeni görev).
  - **Bulunamayan senaryo:** `toast.info(...)` ve `navigate('/missions', { replace: true })`.
  - **`startMission` hata verirse:** `toast.error("Couldn't start the mission. Please try again.")` ve `/missions`'a `replace`.
  - **Dil:** `readFilters(localStore()).language`.
  - **Tur gönderimi:** bugünkü `submitRetrievalTurn` mantığı.
    - Parametreler aynı. `retrieval_logs` ve `turns_remaining` güncellemeleri sonucu beklenmeden gönderilir.
    - Her değişiklikten sonra `writeMission` çağrılır.
    - Çift gönderime karşı `useRef` kilidi kullanılır.
    - Hata olursa `pendingMessage` saklanır. Kota hatası spec'teki mesajla, diğerleri `AiErrorNotice` ile gösterilir.
    - Sayfa yeniden açıldığında `pendingMessage` doluysa aynı uyarı ve "Try again" görünür.
  - **Poly'nin ruh hali:**
    - beklerken `thinking`;
    - cevap geldiğinde `moodForTurn(turn.xp)`;
    - hata olduğunda `gentle`.
    - Cümle `polyLine(mood, turns.length)`.
  - **Görev sonu:**
    - oturum `completed` yapılır, `awardXp('mission', sessionId)` çağrılır;
    - sonuç `{ ...r, leveledUp: r.level > stats.level }` olarak saklanır;
    - `onXp(r)` çağrılır, `markCompleted` çağrılır, `status: 'complete'` yazılır.
  - **Düzen ve metinler:** spec §3 ve mockup'tan birebir. Tur göstergesi `role="img"` ve "Turn N of 7" etiketi taşır. Konuşma alanı `role="log"` ve `aria-live="polite"`.
  - **Telefon (sm altı):** sağ sütun yerine `aria-expanded` düğmeli bir panel.
- [ ] **Step 5: `MissionComplete.tsx`'i yaz.**
  - Üç XP durumu (`awarded > 0`, `0`, `null`) spec'teki metinlerle.
  - `leveledUp` true ise seviye atlama bandı.
  - Butonlar:
    - "Next mission →": `nextMission` ile hedefi seçer, `clearMission` çağırır, hedefe gider; hedef yoksa `/missions`'a gider.
    - "Back to missions": `clearMission` çağırır ve `/missions`'a gider.
    - `onRetryXp`: yalnızca `awardXp`'yi tekrarlar.
- [ ] **Step 6: Çalıştır.** `npm run build && npm run smoke` → hepsi ✓. `npm test` ve `npm run lint` → temiz.
- [ ] **Step 7: Commit.** `feat(missions): mission conversation with resume and completion`

### Task 6: Seçme ekranı, test sekmesi ve eski görünümün silinmesi

**Files:**
- Create: `src/views/missions/MissionsPage.tsx`, `src/views/missions/MissionPicker.tsx`, `src/views/missions/PracticeTests.tsx`
- Modify: `src/App.tsx`, `vercel.json`, `scripts/smoke.mjs`
- Delete: `src/views/PracticeTestsView.tsx`

**Interfaces:**
- Consumes: Task 1, Task 2, Task 3, Task 4 (`stats`, `applyXpResult`), `xpProgress`, `ProgressBar`, `useConfirm`.
- Produces: `<MissionsPage stats />`. `MissionPicker`'daki "Start" yalnızca `/missions/<id>` adresine gider; görevi başlatma ve sürdürme Task 5'teki `MissionChat`'te yapılır. *(spec §2 "Bir göreve başlamak" adımları bu yüzden konuşma ekranında çalışır.)*

- [ ] **Step 1: Smoke'a seçme ekranı kontrollerini ekle (RED).** Sahte REST 4 senaryo döndürür: 2 Daily (A1 ve B1) ve 2 Work (B1 Executive Chef, B1 Airline Pilot).
  1. `/missions` → "Pick a mission". Varsayılan filtre (A1, Daily) ile sayaç satırı "1 mission for Daily life · A1" der. Sayı 1 ise "mission", değilse "missions"; Work'te "Daily life" yerine rol adı yazılır.
  2. B1 → Work seçilir. Rol seçicide "Airline Pilot" ilk sırada; "Executive Chef" seçilince "Allergy at table 4" kartı görünür. Sayfa yenilenince seçimler korunur.
  3. Karttaki "Start Allergy at table 4" butonu `/missions/<uuid>` adresine götürür. Geri gelince "Continue: Allergy at table 4" bandı görünür.
  4. "Find me new missions" (`/api/ai` 3 senaryo döndürür) → üç "NEW" kart en üstte görünür.
  5. `/missions?tab=tests` → "Practice tests" sekmesi seçili (`aria-selected="true"`).
  6. Hiçbir sayfada "Global Progress", "SECURE LINK" veya "ABORT MISSION" metni yok.
  7. `fitsPhone('/missions')`.
  - Çalıştır → ✗.
- [ ] **Step 2: `MissionsPage` ve `MissionPicker`'ı yaz.**
  - Spec §2 ve mockup'a göre.
  - Sekmeler `useSearchParams` ile tutulur, değişim `replace` ile yapılır. Klavyede ←/→ çalışır.
  - Filtre çipleri `aria-pressed` taşır ve `flex-wrap` ile alt satıra geçer.
  - Sayaç satırı `aria-live="polite"`.
  - Yükleme sırasında 6 iskelet kart. Hata olursa "Couldn't load missions." ve "Try again"; bu durumda AI kartı gizlenir.
  - AI üretimi: `callAi('mission-scenarios', { language, level, track: 'job' | 'direct', role })` çağrılır. Sonuç `{ id: 'ai-<zaman>-<i>', isAi: true, level, track, role }` biçimine çevrilip `addAiScenarios`'a eklenir.
  - "Discard" `askConfirm` ile onay ister, sonra `clearMission` çağırır.
- [ ] **Step 3: Test akışını `PracticeTests.tsx`'e taşı.**
  - Bugünkü `selection`, `assessment-interface` ve testler için `results` adımları kendi yerel durumlarıyla birlikte taşınır.
  - `callAi('practice-test', …)` parametreleri ve `test_results` kaydı birebir aynı kalır.
  - Sınıflar Faz 2 bileşenleriyle değiştirilir: `Card`, `Button`, `Chip`, `ProgressBar`.
- [ ] **Step 4: Eski görünümü kaldır.**
  - `App`'te `/missions` rotası `MissionsPage` gösterir.
  - `PracticeTestsView.tsx` silinir.
  - `vercel.json` CSP'sinden `https://api.dicebear.com` çıkar.
  - `grep -rn "dicebear\|PracticeTestsView" src vercel.json` → 0 satır.
- [ ] **Step 5: Çalıştır.** `npm run build && npm run smoke` → hepsi ✓. `npm test` ve `npm run lint` → temiz.
- [ ] **Step 6: Commit.** `feat(missions): one-screen mission picker; tests tab; drop old view`

### Task 7: Ekran görüntüleri, belgeler ve son doğrulama

**Files:**
- Modify: `scripts/screenshots.mjs`, `README.md`

- [ ] **Step 1: `screenshots.mjs`'i genişlet.** Sahte oturum ve sahte REST cevaplarıyla `/missions` ve konuşma ekranını da çeker (375/768/1280/1440, `deviceScaleFactor: 2`). Konuşmada 2 tur olsun.
- [ ] **Step 2: Çalıştır.** `npm run screenshots` → "wrote 20 files".
- [ ] **Step 3: README'yi güncelle.**
  - Features: "AI missions" maddesi tek ekranlı seçmeyi ve kaldığı yerden devam etmeyi anlatsın.
  - Design: `Poly` ve `PolyTip` bileşenlerini ve seviye renklerini anlatsın.
- [ ] **Step 4: Son doğrulama.** `npm test && npm run test:db && npm run lint && npm run build && npm run smoke` → hepsi temiz.
- [ ] **Step 5: Commit ve push.** `docs: phase 3a screenshots and notes`. PR açıklamasına Faz 3a bölümü eklenir; ekran görüntüleri kullanıcıya gönderilir.
