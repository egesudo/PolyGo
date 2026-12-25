# PolyGo Faz 2 — Görsel Kimlik: Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Quest Brutal kimliğini tokenlar, küçük bir bileşen seti, yeni kabuk, ana sayfa, fiyatlandırma, giriş sayfası ve SVG logo ile siteye oturtmak; pazar yerini ve `alert/prompt/confirm`'ü kaldırmak.

**Architecture:**
- Tokenlar `src/index.css` `@theme` içinde ve aynası `src/ui/tokens.ts`'te tutulur (kontrast testi için).
- Bileşenler `src/ui/`'de. Durum mantığı (toast kuyruğu, onay, XP ilerlemesi) saf modüllerde tutulur ve Vitest'in node ortamında test edilir. React katmanı incedir; build, lint ve smoke ile doğrulanır.
- Kabuk `App.tsx`'ten `src/shell/` altına çıkarılır.

**Tech Stack:** React 19, Tailwind v4, react-router 7, Vitest 5 (node ortamı, DOM kütüphanesi yok), Playwright (önceden kurulu; smoke ve PNG ikon üretimi).

**Spec:** `docs/superpowers/specs/2026-12-25-polygo-phase2-visual-identity-design.md`

## Global Constraints

- Renkler (spec'ten): ink #0A0A0A, paper #FFFBEB, card #FFFFFF, muted #475569, sun #FDE047, sky #1A56DB, pop #EC4899, pop-strong #DB2777, grape #7C3AED, win #22C55E, win-soft #86EFAC, danger #DC2626.
- Kontur 3 px (küçük öğelerde 2 px). Köşe: kart 12 px, buton 10 px, çip 8 px. Gölge: 2/4/6 px, 0 bulanıklık, ink renk.
- Odak: `:focus-visible` → 3 px sky outline, 2 px offset. Dokunma hedefi en az 44 px. Gövde metni en az 16 px, satır yüksekliği 1.5.
- Metin kontrastı ≥ 4.5:1. Pop ve sun üstünde yalnızca ink metin; pop üstünde beyaz metin yasak.
- Yazı tipleri: Space Grotesk 400/500/700, Silkscreen 400/700. Plus Jakarta Sans ve Press Start 2P kaldırılır. `--font-game` → Space Grotesk, `--font-pixel` → Silkscreen.
- `prefers-reduced-motion: reduce` → basma kayması ve animasyonlar kapanır.
- Bileşenlerde ham hex yok; yalnızca token sınıfları. Tek istisna: `src/ui/tokens.ts` ve SVG varlıkları.
- Arayüz metinleri İngilizce. Uydurma rakam, yorum veya iddia yok. Pro: "Coming soon", pasif buton, fiyat yok, veri toplanmaz.
- Faz 3 ekranlarının (Missions, Explorer, Vocabulary, Dashboard) düzeni değişmez. Yalnızca Task 7 ve Task 9'daki kaldırma ve bildirim işleri bu ekranlara dokunur.
- Her görev sonunda `npm test`, `npm run lint`, `npm run build` temiz. Smoke'a dokunan görevlerde `npm run smoke` da temiz (`vite preview --port 4173` açıkken).
- Faz 1 eski renk sınıfları (`bg-primary`, `bg-game-yellow`, `shadow-game`…) takma ad olarak çalışmaya devam eder.

## Review Focus

1. **375 px'te yatay taşma:** ana sayfa, fiyatlandırma ve giriş sayfasında `document.documentElement.scrollWidth <= innerWidth`. (Task 6, 7 ve 8 smoke adımları.)
2. **Bildirim seli:** art arda gelen çok sayıda hata → en fazla 3 görünür bildirim. Yer açmak için önce otomatik kapanan en eski bildirim düşer; hiçbiri öyle değilse en eski hata düşer. (Task 3 reducer testi.)
3. **Klavyeyle pencere:** onay penceresi Enter/Space ile açılır, odak içeri girer, Esc `false` ile kapatır, odak tetikleyiciye döner. (Task 3 controller testi + Task 9 smoke adımı.)
4. **Eski yer imleri:** `/packages`, `/gifts` → `/pricing`; `/tutors` → `/`. Hepsi `replace` ile, 404 değil. (Task 7 rota testi + smoke.)
5. **Uzun görünen ad / e-posta** 1280 px menüde taşmaz, kısaltılır. (Task 5: `truncate` sınıfı + menü taşma kontrolü.)

---

### Task 1: Tokenlar, yazı tipleri ve kontrast testi

**Files:**
- Create: `src/ui/tokens.ts`, `src/ui/contrast.ts`, `src/ui/contrast.test.ts`
- Modify: `src/index.css`

**Interfaces:**
- Produces:
  - `export const COLORS: Record<'ink'|'paper'|'card'|'muted'|'sun'|'sky'|'pop'|'popStrong'|'grape'|'win'|'winSoft'|'danger', string>`.
  - `export const TEXT_PAIRS: ReadonlyArray<[fg: keyof typeof COLORS | 'white', bg: keyof typeof COLORS]>`: izinli metin/zemin çiftleri.
  - `contrastRatio(fgHex: string, bgHex: string): number` (WCAG 2.x göreli parlaklık).
  - CSS: `--color-ink … --color-danger` (Tailwind adları kebab: `pop-strong`, `win-soft`); `--shadow-brutal-sm|brutal|brutal-lg`; `--radius-card: 12px`, `--radius-btn: 10px`, `--radius-chip: 8px`; `--font-sans` ve `--font-game` = Space Grotesk, `--font-pixel` = Silkscreen.
  - Eski adlar takma ad olur: `--color-primary` = sky, `--color-game-yellow` = sun, `--color-game-pink` = pop, `--color-game-purple` = grape, `--color-surface` = paper; `--shadow-game` olduğu gibi kalır.

- [ ] **Step 1: Failing test** `src/ui/contrast.test.ts`:
  - `contrastRatio('#000000','#FFFFFF')` ≈ 21 (`toBeCloseTo(21, 1)`).
  - `contrastRatio('#0A0A0A','#FDE047')` ≈ 15.0 (±0.1).
  - `every TEXT_PAIRS entry is ≥ 4.5`.
  - `contrastRatio('#FFFFFF', COLORS.pop) < 4.5` ve `TEXT_PAIRS` içinde `['white','pop']` yok.
  - TEXT_PAIRS en az şunları içerir: `[ink,paper] [ink,card] [muted,paper] [muted,card] [ink,sun] [white,sky] [ink,pop] [white,popStrong] [white,grape] [ink,win] [ink,winSoft] [white,danger] [sky,paper]`.
- [ ] **Step 2:** `npx vitest run src/ui/contrast.test.ts` → FAIL (modül yok).
- [ ] **Step 3:** `tokens.ts` ve `contrast.ts`'i yaz. `index.css`'te:
  - Google Fonts importu `Space+Grotesk:wght@400;500;700&family=Silkscreen:wght@400;700` olur.
  - `@theme` tokenlarını ekle.
  - `body` → `bg-paper text-ink`, 16 px / 1.5.
  - Global `:focus-visible` halkası.
  - `@media (prefers-reduced-motion: reduce)` → `*,*::before,*::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important }`.
  - `.glass` sınıfını sil; kullanıldığı yerler Task 5'te değişir.
- [ ] **Step 4:** test PASS; `npm run lint`, `npm run build` temiz.
- [ ] **Step 5: Commit** — `feat(ui): quest brutal tokens, fonts and contrast checks`

### Task 2: Temel bileşenler

**Files:**
- Create: `src/ui/Button.tsx`, `src/ui/Card.tsx`, `src/ui/Chip.tsx`, `src/ui/ProgressBar.tsx`, `src/ui/Field.tsx`, `src/ui/XpBadge.tsx`, `src/ui/xp.ts`, `src/ui/xp.test.ts`, `src/ui/index.ts`

**Interfaces:**
- Consumes: Task 1 token sınıfları.
- Produces:
  - `xpProgress(xp: number): { level: number; intoLevel: number; perLevel: 500; percent: number }`. Seviye = `floor(xp/500)+1`; negatif ve NaN → 0 kabul edilir.
  - `Button` props: `{ variant?: 'primary'|'secondary'|'danger'|'ghost'; size?: 'sm'|'md'|'lg'; loading?: boolean; to?: string } & ButtonHTMLAttributes`. `to` verilirse react-router `Link` render eder. `loading` → `disabled` + `aria-busy`. Bütün boyutlarda `min-h-11`.
  - `Card({ interactive?, as?, className?, children })`.
  - `Chip({ variant?: 'default'|'level'|'xp'|'soon', children })`: Silkscreen yazı tipi.
  - `ProgressBar({ value: number; max: number; label: string })`: `role="progressbar"`, `aria-valuenow/min/max`, `aria-label`.
  - `Field({ label, error?, id, ...InputHTMLAttributes })`: görünür `<label>`; hata `aria-describedby`'a bağlı ve `role="alert"`.
  - `XpBadge({ xp: number })`: `xpProgress` kullanır; "LV n" çipi + mini ProgressBar.
  - `index.ts` hepsini dışa aktarır.
- Basma efekti: `active:translate-x-[2px] active:translate-y-[2px] active:shadow-brutal-sm`; reduced-motion Task 1'in global kuralıyla söner.

- [ ] **Step 1: Failing test** `src/ui/xp.test.ts`:
  - `xpProgress(0)` → `{level:1,intoLevel:0,perLevel:500,percent:0}`.
  - `xpProgress(510)` → level 2, intoLevel 10, percent 2.
  - `xpProgress(499)` → level 1, percent 99.8.
  - `xpProgress(-5)` ve `xpProgress(NaN)` → level 1, percent 0.
- [ ] **Step 2:** FAIL. **Step 3:** bileşenleri ve `xp.ts`'i yaz. **Step 4:** test PASS; lint, build temiz.
- [ ] **Step 5: Commit** — `feat(ui): button, card, chip, progress, field and xp badge`

### Task 3: Bildirimler ve onay penceresi

**Files:**
- Create: `src/ui/toastQueue.ts`, `src/ui/toastQueue.test.ts`, `src/ui/Toast.tsx`, `src/ui/confirm.ts`, `src/ui/confirm.test.ts`, `src/ui/Modal.tsx`, `src/ui/ConfirmDialog.tsx`
- Modify: `src/main.tsx` (sağlayıcılar), `src/ui/index.ts`

**Interfaces:**
- Produces:
  - `type ToastKind = 'success'|'info'|'error'`.
  - `interface ToastItem { id: number; kind: ToastKind; message: string; durationMs: number | null }`.
  - `toastReducer(state: ToastItem[], action: {type:'push'; kind; message; id} | {type:'dismiss'; id}): ToastItem[]`. Süre: success/info `4000`, error `null` (kalıcı). En fazla 3 öğe; 4. gelince önce `durationMs !== null` olan en eskisi düşer, yoksa en eski düşer.
  - `ToastProvider` ve `useToast(): { success(msg): void; info(msg): void; error(msg): void; dismiss(id): void }`.
    - Bölge: success/info `role="status" aria-live="polite"`, error `role="alert"`.
    - Her bildirimin kapatma butonunda `aria-label="Dismiss"` var.
    - Konum: sağ altta. Poly sağ altta durduğu için `bottom-28` üstünde yığılır.
  - `createConfirmController()` → `{ request(opts: ConfirmOptions): Promise<boolean>; resolve(answer: boolean): void; current(): ConfirmOptions | null; subscribe(fn): () => void }`.
    - `ConfirmOptions = { title: string; message?: string; confirmLabel?: string; danger?: boolean }`.
    - Açık bir istek varken yeni `request` gelirse önceki `false` ile çözülür.
  - `ConfirmProvider` ve `useConfirm(): (opts: ConfirmOptions) => Promise<boolean>`.
  - `Modal({ open, title, onClose, children, initialFocusRef? })`: portal, `role="dialog"`, `aria-modal="true"`, `aria-labelledby`.
    - Açılınca odak ilk odaklanabilir öğeye (ya da `initialFocusRef`'e) gider; Tab/Shift+Tab pencere içinde döner.
    - Esc ve arka plan tıklaması `onClose` çağırır; kapanınca odak önceki `document.activeElement`'e döner; arka planda kaydırma kilitlenir.
  - `ConfirmDialog` Modal'ı kullanır: "Cancel" (secondary) ve onay butonu (`danger` ise danger varyantı).

- [ ] **Step 1: Failing tests:**
  - `toastQueue.test.ts`:
    - push success → `durationMs 4000`; push error → `null`.
    - Üç başarı + bir hata gelince en eski başarı düşer ve hata kalır.
    - Dört hata gelince en eski hata düşer.
    - dismiss bilinmeyen id → state değişmez (aynı referans).
  - `confirm.test.ts`:
    - `request` sonra `resolve(true)` → `true`.
    - `current()` açıkken seçenekleri, kapandıktan sonra `null` döner.
    - İkinci `request` öncekini `false` ile çözer.
    - Aboneler her değişimde çağrılır.
- [ ] **Step 2:** FAIL. **Step 3:** yaz; `main.tsx`'te `<BrowserRouter><ToastProvider><ConfirmProvider><App/></ConfirmProvider></ToastProvider></BrowserRouter>`. **Step 4:** PASS; lint, build temiz.
- [ ] **Step 5: Commit** — `feat(ui): toasts and accessible confirm dialog`

### Task 4: Logo ve favicon seti

**Files:**
- Create: `src/ui/PolyMark.tsx`, `public/favicon.svg` (üzerine yazılır), `scripts/make-icons.mjs`, `src/assets.test.ts`
- Modify: `src/components/Logo.tsx`, `index.html`, `public/site.webmanifest`, `package.json` (`"icons": "node scripts/make-icons.mjs"`)
- Delete: `public/Polygo-logo.png`, `public/favicon-96x96.png`
- Regenerate: `public/apple-touch-icon.png` (180), `public/icon-192.png`, `public/icon-512.png`, `public/favicon.ico`

**Interfaces:**
- Produces:
  - `PolyMark({ size?: number; title?: string })`: Poly başının satır içi SVG'si. Kalın ink kontur; renkler PolyCompanion'ın 1. seviye yeşilinden. `title` yoksa `aria-hidden`.
  - `Logo({ light?: boolean; size?: 'sm'|'md' })`: PolyMark + "Poly" metni + ink konturlu sun kutuda "Go"; `aria-label="PolyGo"`. Slogan kalkar.
  - `scripts/make-icons.mjs`: Playwright ile `public/favicon.svg`'yi 180/192/512 PNG'ye çevirir; 16+32 PNG'leri tek bir `favicon.ico`'ya (PNG gömülü ICO başlığı, elle yazılır) paketler. Komut idempotenttir.
  - Manifest: `name: "PolyGo"`, `short_name: "PolyGo"`, `theme_color: "#FDE047"`, `background_color: "#FFFBEB"`; 192/512 ikonlar.
  - `index.html`: favicon.svg (`type="image/svg+xml"`), favicon.ico, apple-touch-icon, manifest, `<meta name="theme-color" content="#FDE047">`.

- [ ] **Step 1: Failing test** `src/assets.test.ts` (node `fs`):
  - `public/` altındaki her dosya < 100 KB.
  - `public/Polygo-logo.png` yok.
  - `src/`, `index.html` ve `public/site.webmanifest` içinde `Polygo-logo` geçmiyor.
  - Manifest `icons` listesi 192 ve 512 içeriyor ve dosyaları mevcut.
- [ ] **Step 2:** FAIL (3.8 MB PNG var). **Step 3:** SVG ve bileşenleri yaz, `npm run icons`'ı çalıştır, eski dosyaları sil. **Step 4:** PASS; lint, build temiz; `dist/` toplam boyutu öncekinden ≥ 3.5 MB küçük (`du -sh dist` önce/sonra).
- [ ] **Step 5: Commit** — `feat(brand): svg wordmark, poly mark and favicon set`

### Task 5: Kabuk — menü ve alt bilgi

**Files:**
- Create: `src/shell/AppNav.tsx`, `src/shell/AppFooter.tsx`
- Modify: `src/App.tsx` (menü/alt bilgi JSX'i, Friday şeridi, coin göstergesi, `showCampaign` kalkar), `scripts/smoke.mjs`

**Interfaces:**
- Consumes: Task 2 `Button`, `XpBadge`; Task 4 `Logo`; Faz 1 `isGuest`, `VIEW_PATHS`.
- Produces:
  - `AppNav({ session, xp: number, onSignOut(): void })`.
    - Bağlantılar sırasıyla "Missions" `/missions`, "Explorer" `/explorer`, "Vocabulary" `/vocabulary`, "Pricing" `/pricing`. React-router `NavLink`; aktif olana `aria-current="page"`.
    - Kırılma: masaüstü `hidden xl:flex`, hamburger `xl:hidden`. Hamburgerde `aria-label="Open menu"/"Close menu"`, `aria-expanded`, `aria-controls="mobile-menu"`.
    - Hesap alanı:
      - Kayıtlı oturum: `XpBadge` + ad düğmesi (`/dashboard`; görünen ad `max-w-[12rem] truncate`) + "Sign out".
      - Misafir: "Log in" + "Save progress" (`/auth?mode=signup`).
      - Oturumsuz: "Log in" + "Start free" (`/auth?mode=signup`).
    - Bağlantıya tıklanınca mobil menü kapanır.
  - `AppFooter({ onOpenLegal(type: 'tos'|'privacy'): void })`:
    - İçerik: Logo; bağlantılar Missions, Explorer, Pricing, About, Contact; "Privacy" ve "Terms" butonları `onOpenLegal`'ı çağırır.
    - "© {yıl} PolyGo" satırı.
    - `LEGAL_CONTENT.footer.org` ve `email` korunur (sahibinin gerçek bilgisi).

- [ ] **Step 1: Failing smoke checks** (`scripts/smoke.mjs`):
  - Menü testi artık "Missions" adlı bağlantıyı arar. 800, 1100 ve 1300 px'te `/missions`'a ulaşılır.
  - Ana sayfada hiçbir yerde "FRIDAY" metni yok.
  - 1280 px'te `nav` taşmıyor (`scrollWidth <= clientWidth`). Smoke oturum açamadığı için uzun ad durumu (Review Focus 5) kodla güvenceye alınır: ad düğmesi `data-testid="account-name"` taşır ve `max-w-[12rem] truncate` sınıflarıyla render edilir.
  - İlk Tab basışında odaklanan öğenin `outlineStyle !== 'none'` ve `outlineWidth === '3px'`.
- [ ] **Step 2:** `npm run build && (preview) && npm run smoke` → FAIL ("Missions" bağlantısı yok, FRIDAY var).
- [ ] **Step 3:** AppNav ve AppFooter'ı yaz; App.tsx'te eski menü, alt bilgi, şerit ve coin kodunu sil, yerine bu bileşenleri koy. **Step 4:** smoke PASS; test, lint, build temiz.
- [ ] **Step 5: Commit** — `feat(shell): quest brutal nav and footer`

### Task 6: Ana sayfa

**Files:**
- Modify (yeniden yaz): `src/views/HomeView.tsx`
- Modify: `src/App.tsx` (HomeView props), `scripts/smoke.mjs`

**Interfaces:**
- Consumes: Task 2 bileşenleri; `PolyCompanion` (`position="relative"`).
- Produces: `HomeView()`. Prop yok; gezinme `Button to=` ile.
- İçerik (spec §5):
  1. Hero:
     - `<h1>` "Speak it. Play it. <mark>Level up.</mark>"; mark `bg-grape text-white`.
     - Açıklama: "Role-play real conversations with an AI partner, get instant feedback, and earn XP while Poly grows with you."
     - Butonlar: "Start a mission" `/missions` (primary, lg) ve "Explore the world" `/explorer` (secondary, lg).
     - Sağda Poly ve statik görev balonu: "Barista: Hi! What can I get you today?" + çip "+50 XP".
  2. Üç Card: "AI Missions" / "World Explorer" / "My Vocabulary"; her birinde lucide ikon (`aria-hidden`), iki satır açıklama ve bağlantı.
  3. "How it works": 4 numaralı adım. "Talk" → "Get feedback" → "Earn XP" → "Poly levels up".
  4. Kapanış Card'ı: "Free to start. No card, no account needed." + "Start a mission".
- `TUTORS`, `COURSES`, `LANGUAGES`, `onBook`, `userState` importları ve prop'ları kalkar.

- [ ] **Step 1: Failing smoke checks:**
  - `/`'de "Start a mission" butonu → `/missions`.
  - Sayfada "50k", "4.9", "Enterprise", "testimonial" (büyük/küçük harf duyarsız) metinleri yok.
  - 375 px'te `scrollWidth <= innerWidth`.
- [ ] **Step 2:** FAIL. **Step 3:** yaz. **Step 4:** smoke PASS; test, lint, build temiz.
- [ ] **Step 5: Commit** — `feat(home): mission-first quest brutal home page`

### Task 7: Fiyatlandırma ve pazar yerinin kaldırılması

**Files:**
- Modify (yeniden yaz): `src/views/PricingView.tsx`
- Modify: `src/types.ts`, `src/routes.ts`, `src/routes.test.ts`, `src/App.tsx`, `src/data.ts`, `src/views/DashboardView.tsx`, `scripts/smoke.mjs`, `vercel.json` (img-src'den unsplash, dicebear, picsum ve transparenttextures çıkar; flagcdn ve googleusercontent kalır)
- Delete: `src/views/BrowseView.tsx`, `src/views/PackagesView.tsx`, `src/views/GiftsView.tsx`, `src/components/TutorCards.tsx`

**Interfaces:**
- Produces:
  - `View` = `'home'|'auth'|'dashboard'|'practice-tests'|'vocabulary'|'pricing'|'about'|'contact'|'explorer'` (9 görünüm).
  - `export const LEGACY_REDIRECTS: Record<string, string> = { '/tutors': '/', '/packages': '/pricing', '/gifts': '/pricing' }`.
  - App, her biri için `<Route path=… element={<Navigate to=… replace/>}/>` ekler.
  - `PricingView()`. Prop yok. İçerik spec §6'dan aynen:
    - Free kartı: "10 AI turns a day as a guest, 60 with a free account" ve diğer maddeler; "Start free" → `/auth?mode=signup`.
    - Pro kartı: `grape`; `Chip variant="soon"` "Coming soon"; "Planned" altında maddeler; `<Button disabled aria-disabled="true">Coming soon</Button>`; fiyat yok.
    - SSS: "Is it really free?", "What counts as an AI turn?".
  - `data.ts` yalnızca `LANGUAGES`'ı tutar (Vocabulary kullanıyor); `Tutor`, `Course`, `PLANS`, `PACKAGES`, `GIFT_PACKS`, `TUTORS`, `COURSES`, `TESTIMONIALS` silinir.
  - App'ten `handleBook`, `userState`/`setUserState` tokens senkronu silinir. DashboardView'e `userState` gerekiyorsa yalnızca kullandığı alanlar geçer.
  - Dashboard'dan `lessons` sorgusu, durumu, önbellek alanı ve "Upcoming Lessons" / "4/5 Lessons" blokları kalkar.

- [ ] **Step 1: Failing tests:**
  - `src/routes.test.ts`:
    - "covers all 9 views".
    - `viewForPath('/tutors')` → `null`.
    - `LEGACY_REDIRECTS` anahtarları `VIEW_PATHS` değerleriyle çakışmaz ve her hedef bir `VIEW_PATHS` değeridir.
  - Smoke:
    - `/packages` ve `/gifts` → `/pricing`; `/tutors` → `/`.
    - `/pricing`'te "Coming soon" butonu `disabled`.
    - Sayfada "$" veya "€" fiyatı yok.
    - 375 px'te `/pricing` taşmıyor.
- [ ] **Step 2:** FAIL. **Step 3:** yaz, dosyaları sil, `grep -rn "TUTORS\|PACKAGES\|GIFT_PACKS\|handleBook\|from('lessons')" src` → boş. **Step 4:** test, lint, build, smoke temiz.
- [ ] **Step 5: Commit** — `feat(pricing): free/pro showcase; remove tutor marketplace`

### Task 8: Giriş, Hakkında, İletişim ve yasal metinler

**Files:**
- Modify: `src/views/AuthView.tsx` (yalnızca görünüm), `src/components/LegalViews.tsx`, `src/components/LegalModals.tsx`, `src/data/legal.ts`, `src/App.tsx` (`SecuritySection` kullanılıyorsa kaldır), `scripts/smoke.mjs`

**Interfaces:**
- Consumes: Task 2 `Field`, `Button`, `Card`; Task 3 `Modal`.
- Davranış:
  - AuthView: Faz 1 mantığı (`?next`, `?mode`, misafir yükseltme, Google yönlendirmesi) aynen kalır. Form alanları `Field`'a, butonlar `Button`'a geçer. Hata `Field error` veya form üstünde `role="alert"` kartı olarak gösterilir.
  - LegalModals → `Modal` (başlık, kaydırılabilir gövde, "Close").
  - LegalViews:
    - `SecuritySection` silinir ("Enterprise-Grade" iddiası).
    - Contact'taki "Visit Our Tech Hub" adres bloğu silinir. E-posta (`LEGAL_CONTENT.footer.email`) ve iletişim metni kalır.
    - About metni ürünün gerçek tanımına güncellenir (spec "Amaç").

- [ ] **Step 1: Failing smoke checks:**
  - `/auth`'ta etiketli e-posta alanı var (`getByLabel('Email')` görünür).
  - Boş gönderim → `role="alert"` içinde "valid email".
  - `/about` ve `/contact`'ta "Enterprise" ve "Tech Hub" yok.
  - 375 px'te `/auth` taşmıyor.
- [ ] **Step 2:** FAIL. **Step 3:** yaz. **Step 4:** Faz 1 `validation.test.ts` dahil tüm testler, lint, build ve smoke temiz.
- [ ] **Step 5: Commit** — `feat(auth,legal): restyle auth, legal modal and info pages`

### Task 9: alert / prompt / confirm geçişi

**Files:**
- Modify: `src/views/DashboardView.tsx`, `src/views/VocabularyView.tsx`, `scripts/smoke.mjs`

**Interfaces:**
- Consumes: Task 3 `useToast`, `useConfirm`, `Modal`; Task 2 `Field`, `Button`.
- Dönüşümler:
  - Dashboard:
    - `prompt("Enter goal title:")` → "New goal" Modal'ı: `Field` "Goal title", 1–80 karakter, "Add goal".
    - `confirm("Delete this goal?")` → `useConfirm({ title: 'Delete this goal?', confirmLabel: 'Delete', danger: true })`.
    - `alert(error.message)` → `toast.error`.
  - Vocabulary:
    - Başarı ("Reading saved") → `toast.success`.
    - Hatalar → `toast.error`; "user_vocabulary table" geliştirici mesajı → "Couldn't load your words. Please try again.".
    - "Please enter a word." → `Field error`.
    - "Please select at least one word." → buton zaten `disabled`; mesaj `toast.info` olur.
    - Kelime silme → `useConfirm`.

- [ ] **Step 1: Failing check:** `grep -rnE "\b(alert|prompt|confirm)\(" src` → 0 satır (şu an 13). Smoke'a eklenir: her sayfa ziyaretinde `page.on('dialog')` → kayıtlı hata. Klavye akışı (Review Focus 3) `confirm.test.ts` ve Modal davranışıyla Task 3'te kapsanır; Dashboard oturum gerektirdiği için smoke'ta yalnızca dialog olayı yokluğu kontrol edilir.
- [ ] **Step 2:** grep 13 satır → FAIL. **Step 3:** dönüştür. **Step 4:** grep boş; test, lint, build, smoke temiz.
- [ ] **Step 5: Commit** — `refactor(ui): replace browser dialogs with toasts and modals`

### Task 10: Görsel kontrol ve belgeler

**Files:**
- Create: `scripts/screenshots.mjs`
- Modify: `README.md` (Features ve "Design" bölümü: tokenlar ve `src/ui`), `package.json` (`"screenshots": "node scripts/screenshots.mjs"`)

**Interfaces:**
- `scripts/screenshots.mjs [baseUrl] [outDir]`: `/`, `/pricing` ve `/auth` sayfalarını 375, 768, 1280 ve 1440 px'te, `deviceScaleFactor: 2` ile tam sayfa olarak `outDir`'e (varsayılan `docs/design/phase2-screens/`) kaydeder. Smoke ile aynı şekilde dış istekleri engeller.

- [ ] **Step 1:** `npm test && npm run test:db && npm run lint && npm run build`, ardından preview + `npm run smoke` → hepsi temiz.
- [ ] **Step 2:** `npm run screenshots`. 12 PNG üretilir; kullanıcıya gönderilir (SendUserFile). PNG'ler commit edilmez: `docs/design/phase2-screens/` `.gitignore`'a eklenir.
- [ ] **Step 3: Commit + push** — `docs: phase 2 design notes and screenshot script`; PR açıklamasına Faz 2 bölümü eklenir.
