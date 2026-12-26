# PolyGo

**PolyGo** is a playful, AI-powered language practice app. You talk your way through role-play missions with an AI partner, explore countries on an interactive world map, build your own vocabulary list, and earn XP while Poly — a small chameleon who grows with you — cheers you on.

Live: [polygoapp.com](https://polygoapp.com)

> **Development note:** PolyGo was planned and built together with AI tools ("vibe coding").

## Features

- **AI missions** — role-play conversations (daily life or job tracks, CEFR A1–C2) with a tip and suggested replies on every turn. One screen picks the mission (language, level, track, role — remembered between visits; Poly can write 3 fresh ones), each mission has its own address (`/missions/<id>`), and a refresh picks the conversation up where it left off. Every finished mission pays +50 XP from the server.
- **Practice tests** — AI-generated multiple-choice tests for language and job tracks.
- **World Explorer** — read a short culture article about a country, pass its quiz, and mark it explored.
- **My Vocabulary** — save words and generate a short reading text that uses them.
- **XP, levels and streaks** — awarded by the server, so progress can't be faked from the browser.
- **Try without an account** — guests get an anonymous session; signing up later keeps their progress.
- **Free, with Pro on the way** — everything above is free (10 AI turns a day as a guest, 60 with an account). Pro is shown as "Coming soon"; nothing is sold or collected yet.

## Architecture

| Part | Where | Notes |
| --- | --- | --- |
| Web app | `src/` | React 19, Vite 6, Tailwind v4, react-router |
| AI endpoint | `api/ai.ts` → `server/ai/*` | One Vercel function. Prompts live on the server; the browser sends `{ task, params }`. Gemini is called with a JSON response schema. |
| Database | Supabase (Postgres + Auth) | Row-level security on every table. XP via `award_xp()`, AI quota via `consume_ai_quota()` (guests 10/day, accounts 60/day). |

The Gemini API key exists **only on the server**; it is never shipped to the browser.

## Design

The look is **Quest Brutal**: warm paper background, thick ink outlines, hard offset shadows, bright sun/sky/pop/grape accents, Space Grotesk for text and Silkscreen for small game labels.

- **Tokens** live in `src/index.css` (`@theme`) and are mirrored in `src/ui/tokens.ts`; `src/ui/contrast.test.ts` checks every allowed text/background pair reaches 4.5:1. Components use token classes (`bg-sun`, `text-ink`, `shadow-brutal`…), never raw hex.
- **Components** live in `src/ui/`: `Button`, `Card`, `Chip`, `ProgressBar`, `Field`, `XpBadge`, `Modal`, toasts (`useToast`) and confirmations (`useConfirm`). The app never uses the browser's `alert`/`confirm`/`prompt`.
- **Brand:** `src/ui/PolyMark.tsx` and `public/favicon.svg` draw Poly's head (always green); `npm run icons` renders the PNG/ICO icons from the SVG.
- **Poly in the app:** `src/ui/Poly.tsx` draws the chameleon (head or full body) with moods — idle, thinking, happy, gentle, celebrate — and stays still when the visitor prefers reduced motion. Its colour follows the learner's level: grey 1–2, green 3–4, blue 5–6, purple 7–8, orange 9–10, gold 11+. Poly always sits inside the page (never floating over it); `PolyTip` is the one-line hint card at the top of Explorer, Vocabulary and Dashboard.
- **Screenshots:** with `npm run preview -- --port 4173` running, `npm run screenshots` saves the home, pricing, auth, mission picker and a two-turn mission conversation at 375/768/1280/1440 px to `docs/design/screens/` (git-ignored; the missions pages use a fake session and canned answers).

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000 (the /api/ai endpoint runs inside the dev server)
```

### Environment variables

| Name | Used by | Required |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | browser + server | yes |
| `VITE_SUPABASE_ANON_KEY` | browser + server | yes |
| `GEMINI_API_KEY` | server only (`/api/ai`) | yes |
| `GEMINI_MODEL` | server only | no (defaults to `gemini-3-flash-preview`) |

### Database

- Existing project: run `supabase/migrations/20261225000000_foundation.sql` in the Supabase SQL Editor (safe to run more than once).
- New project: run `supabase_schema.sql` (the migration plus the mission scenario seed).

See [`docs/setup/phase1-checklist.md`](docs/setup/phase1-checklist.md) for the full Supabase and Vercel setup.

## Tests

```bash
npm test          # unit tests (Vitest)
npm run test:db   # migration + SQL tests on a throwaway local PostgreSQL 16
npm run lint      # type check
npm run build && npm run preview -- --port 4173   # then, in another terminal:
npm run smoke     # browser smoke test (Playwright)
```

## Tech stack

React · TypeScript · Vite · Tailwind CSS · Supabase · Google Gemini · Vercel
