// Full-page screenshots at four widths, against a running `vite preview`.
// Public pages load as a visitor; the missions pages use a fake signed-in session and canned
// Supabase/AI answers, so no backend is needed. Usage: node scripts/screenshots.mjs [baseUrl] [outDir]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.argv[2] ?? 'http://localhost:4173';
const OUT = process.argv[3] ?? 'docs/design/screens';
const PAGES = [['home', '/'], ['pricing', '/pricing'], ['auth', '/auth']];
const WIDTHS = [375, 768, 1280, 1440];

const MISSION_ID = '11111111-1111-4111-8111-111111111111';
const SCENARIOS = [
  ['Ordering coffee', 'Order a drink and a snack at a busy café.', 'Social'],
  ['Asking for directions', 'Find your way to the train station.', 'Travel'],
  ['Checking into a hotel', 'Give your booking details and ask about breakfast.', 'Travel'],
  ['At the pharmacy', 'Describe a headache and ask what to take.', 'Health'],
  ['Meeting a neighbour', 'Introduce yourself and make small talk.', 'Social'],
].map(([title, description, category], i) => ({
  id: i === 0 ? MISSION_ID : `0000000${i}-2222-4222-8222-222222222222`, title, description, category, difficulty: 'A1', path: 'Direct',
}));
const REPLIES = [
  { reply: 'Hi! What can I get you today?', feedback: 'Nice greeting! "Good morning" also works here.', xp: 25, hints: ["I'd like a latte, please.", 'Could I see the menu?'] },
  { reply: 'Sure. Small, medium or large?', feedback: '"Could I have…" sounds more polite than "I want".', xp: 15, hints: ['A medium one, please.', 'Small, thanks.'] },
];

async function signedIn(context) {
  await context.route(/\/rest\/v1\//, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const table = url.pathname.split('/').pop();
    let body = [];
    if (table === 'retrieval_scenarios') {
      const eq = url.searchParams.get('id');
      body = eq ? SCENARIOS.filter((s) => `eq.${s.id}` === eq) : SCENARIOS;
    } else if (table === 'retrieval_sessions' && req.method() === 'POST') body = { id: 'sess-1' };
    else if (table === 'profiles') body = { id: 'u1', xp: 1234, level: 3, streak: 4 };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  let turn = 0;
  await context.route(/\/api\/ai$/, (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: REPLIES[Math.min(turn++, 1)] }) }));
  await context.addInitScript(() => {
    const now = Math.floor(Date.now() / 1000);
    const user = {
      id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'learner@example.com',
      is_anonymous: false, app_metadata: {}, created_at: new Date().toISOString(), user_metadata: { full_name: 'Alex' },
    };
    localStorage.setItem('sb-kghosyhfubdaeufkbwfl-auth-token', JSON.stringify({
      access_token: 'screens', refresh_token: 'screens', token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, user,
    }));
  });
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
let written = 0;
for (const width of WIDTHS) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
  // Same rule as the smoke test: only the app's own origin loads; also hide the cookie banner.
  await context.route(/^https?:\/\//, (route) =>
    route.request().url().startsWith(BASE) ? route.continue() : route.abort());
  await context.addInitScript(() => {
    localStorage.setItem('cookie-consent', JSON.stringify({ necessary: true, analytics: false, marketing: false }));
  });
  const page = await context.newPage();
  for (const [name, path] of PAGES) {
    await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/${name}-${width}.png`, fullPage: true });
    written++;
  }
  await context.close();

  const missions = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
  await missions.route(/^https?:\/\//, (route) =>
    route.request().url().startsWith(BASE) ? route.continue() : route.abort());
  await missions.addInitScript(() => {
    localStorage.setItem('cookie-consent', JSON.stringify({ necessary: true, analytics: false, marketing: false }));
  });
  await signedIn(missions);
  const p = await missions.newPage();
  await p.goto(`${BASE}/missions`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${OUT}/missions-${width}.png`, fullPage: true });
  written++;
  await p.goto(`${BASE}/missions/${MISSION_ID}`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  for (const line of ['Good morning!', 'I want a latte.']) {
    await p.getByLabel(/Your reply/).fill(line);
    await p.getByRole('button', { name: 'Send' }).click();
    await p.waitForTimeout(800);
  }
  await p.screenshot({ path: `${OUT}/mission-chat-${width}.png`, fullPage: true });
  written++;
  await missions.close();
}
await browser.close();
console.log(`screenshots: wrote ${written} files to ${OUT}`);
