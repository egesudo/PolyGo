// Browser smoke test against a running `vite preview` (default http://localhost:4173).
// Must pass even when Supabase is unreachable. Usage: node scripts/smoke.mjs [baseUrl]
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.argv[2] ?? process.env.SMOKE_BASE_URL ?? 'http://localhost:4173';
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); console.log(`${ok ? '✓' : '✗'} ${msg}`); };

const browser = await chromium.launch();
const context = await browser.newContext();
// Keep the run offline-friendly and fast: only the app's own origin is loaded.
await context.route(/^https?:\/\//, (route) =>
  route.request().url().startsWith(BASE) ? route.continue() : route.abort());
const page = await context.newPage();
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
const dialogs = [];
page.on('dialog', async (d) => { dialogs.push(`${d.type()}: ${d.message()}`); await d.dismiss(); });

const settle = () => page.waitForTimeout(1200);
const mainText = async () => (await page.locator('main').innerText()).slice(0, 400);

for (const path of ['/', '/missions', '/explorer', '/pricing', '/about', '/nope']) {
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
  await settle();
  const before = await mainText();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await settle();
  const after = await mainText();
  check(new URL(page.url()).pathname === path && before.length > 0 && before === after, `${path} renders and survives a refresh`);
}
check((await page.title()).includes('not found'), '/nope shows the 404 page');

await page.goto(BASE + '/dashboard', { waitUntil: 'domcontentloaded' });
await page.waitForURL(/\/auth\?next=/, { timeout: 8000 }).catch(() => {});
const u = new URL(page.url());
check(u.pathname + u.search === '/auth?next=%2Fdashboard', '/dashboard without a session redirects to /auth?next=%2Fdashboard');

for (const width of [800, 1100, 1300]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await settle();
  const link = () => page.locator('nav').getByRole('link', { name: 'Missions', exact: true }).locator('visible=true').first();
  if ((await link().count()) === 0) {
    const toggle = page.getByRole('button', { name: 'Open menu' });
    if (await toggle.isVisible()) {
      await toggle.click();
      await page.waitForTimeout(400);
    }
  }
  let reached = false;
  if ((await link().count()) > 0) {
    await link().click();
    reached = await page.waitForURL('**/missions', { timeout: 5000 }).then(() => true, () => false);
  }
  check(reached, `at ${width}px the menu leads to Missions`);
}

// Shell: no sales banner, nav fits at 1280px, keyboard focus is visible.
await page.setViewportSize({ width: 1280, height: 900 });
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await settle();
check(!(await page.locator('body').innerText()).includes('FRIDAY'), 'no Friday sale banner');
const navFits = await page.locator('nav').first().evaluate((n) => n.scrollWidth <= n.clientWidth);
check(navFits, 'nav does not overflow at 1280px');
await page.keyboard.press('Tab');
const focusRing = await page.evaluate(() => {
  const s = getComputedStyle(document.activeElement);
  return { style: s.outlineStyle, width: s.outlineWidth };
});
check(focusRing.style !== 'none' && focusRing.width === '3px', `first Tab stop shows a 3px focus ring (${focusRing.style} ${focusRing.width})`);

// Home: mission-first, honest copy, fits a phone.
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await settle();
const homeText = (await page.locator('main').innerText()).toLowerCase();
const banned = ['50k', '4.9', 'enterprise', 'testimonial'].filter((w) => homeText.includes(w));
check(banned.length === 0, `home has no unbacked claims${banned.length ? ': ' + banned.join(', ') : ''}`);
const startMission = page.locator('main').getByRole('link', { name: 'Start a mission' }).first();
let missionOpened = false;
if ((await startMission.count()) > 0) {
  await startMission.click();
  missionOpened = await page.waitForURL('**/missions', { timeout: 5000 }).then(() => true, () => false);
}
check(missionOpened, 'home "Start a mission" opens /missions');

async function fitsPhone(path) {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
  await settle();
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  check(fits, `${path} has no horizontal scroll at 375px`);
  await page.setViewportSize({ width: 1280, height: 900 });
}
await fitsPhone('/');

// Marketplace is gone: old links redirect, Pro is a disabled showcase with no price.
for (const [from, to] of [['/packages', '/pricing'], ['/gifts', '/pricing'], ['/tutors', '/']]) {
  await page.goto(BASE + from, { waitUntil: 'domcontentloaded' });
  await settle();
  check(new URL(page.url()).pathname === to, `${from} redirects to ${to}`);
}
await page.goto(BASE + '/pricing', { waitUntil: 'domcontentloaded' });
await settle();
const proButton = page.locator('main').getByRole('button', { name: 'Coming soon' });
check((await proButton.count()) === 1 && (await proButton.isDisabled()), 'Pro "Coming soon" button is disabled');
check(!/[$€£]\s?\d/.test(await page.locator('main').innerText()), 'pricing shows no price');
await fitsPhone('/pricing');

// Auth: labelled fields, errors announced, fits a phone.
await page.goto(BASE + '/auth', { waitUntil: 'domcontentloaded' });
await settle();
check(await page.getByLabel('Email').isVisible().catch(() => false), 'auth email field has a visible label');
const submit = page.locator('main form').getByRole('button', { name: /log in|sign in/i });
if ((await submit.count()) > 0) await submit.first().click();
await page.waitForTimeout(300);
const alertText = (await page.locator('main [role="alert"]').allInnerTexts()).join(' ');
check(/valid email/i.test(alertText), 'empty auth submit announces "valid email" in an alert');
await fitsPhone('/auth');

for (const path of ['/about', '/contact']) {
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
  await settle();
  const text = await page.locator('main').innerText();
  check(!/enterprise|tech hub/i.test(text), `${path} has no "Enterprise" or "Tech Hub" claims`);
}

// Modal keyboard behaviour on the footer's Privacy dialog.
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await settle();
const privacy = page.locator('footer').getByRole('button', { name: 'Privacy' });
await privacy.focus();
await page.keyboard.press('Enter');
const dialog = page.getByRole('dialog');
await dialog.waitFor({ timeout: 3000 }).catch(() => {});
const inDialog = () => page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
let trapped = (await dialog.count()) === 1 && (await inDialog());
for (let i = 0; i < 6 && trapped; i++) {
  await page.keyboard.press('Tab');
  trapped = await inDialog();
}
check(trapped, 'legal dialog opens with focus inside and Tab stays inside');
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
const returned = await page.evaluate(() => document.activeElement?.textContent?.trim() === 'Privacy');
check((await dialog.count()) === 0 && returned, 'Esc closes the dialog and returns focus to the trigger');

// Signed-in checks: a fake session in localStorage and canned Supabase REST answers (no network).
async function signedInPage(rest = {}, ai = null, width = 1280) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  await ctx.route(/^https?:\/\//, (route) =>
    route.request().url().startsWith(BASE) ? route.continue() : route.abort());
  const calls = [];
  await ctx.route(/\/rest\/v1\//, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const table = url.pathname.split('/').pop();
    calls.push(`${req.method()} ${table}`);
    let answer = rest[`${req.method()} ${table}`] ?? rest[table] ?? { body: [] };
    if (typeof answer === 'function') answer = answer(url);
    await route.fulfill({
      status: answer.status ?? 200,
      contentType: 'application/json',
      headers: { 'content-range': answer.range ?? '0-0/*', 'access-control-expose-headers': 'content-range' },
      body: JSON.stringify(answer.body ?? null),
    });
  });
  await ctx.addInitScript(() => {
    const now = Math.floor(Date.now() / 1000);
    const user = {
      id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated',
      email: 'learner@example.com', is_anonymous: false, app_metadata: {}, created_at: new Date().toISOString(),
      user_metadata: { full_name: 'Maximilian Alexander Konstantinopoulos III' },
    };
    localStorage.setItem('sb-kghosyhfubdaeufkbwfl-auth-token', JSON.stringify({
      access_token: 'smoke', refresh_token: 'smoke', token_type: 'bearer', expires_in: 3600, expires_at: now + 3600, user,
    }));
    localStorage.setItem('cookie-consent', JSON.stringify({ necessary: true, analytics: false, marketing: false }));
  });
  const aiCalls = [];
  if (ai) {
    await ctx.route(/\/api\/ai$/, async (route) => {
      const { task, params } = JSON.parse(route.request().postData() || '{}');
      aiCalls.push({ task, params });
      const answer = await ai(task, params);
      await route.fulfill({ status: answer.status ?? 200, contentType: 'application/json', body: JSON.stringify(answer.body ?? null) });
    });
  }
  const p = await ctx.newPage();
  p.on('pageerror', (e) => pageErrors.push(e.message));
  p.on('dialog', async (d) => { dialogs.push(`${d.type()}: ${d.message()}`); await d.dismiss(); });
  return { ctx, p, calls, aiCalls };
}

{
  // Long name: cut with an ellipsis, nav still fits.
  const { ctx, p } = await signedInPage();
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  const name = p.locator('[data-testid="account-name"]');
  const cut = (await name.count()) === 1 && await name.evaluate((el) => {
    const nodes = [el, ...el.querySelectorAll('*')];
    const clipped = nodes.some((n) => getComputedStyle(n).textOverflow === 'ellipsis' && n.scrollWidth > n.clientWidth);
    return clipped && el.getBoundingClientRect().width <= 192;
  });
  check(cut, 'a 40-character name is cut with an ellipsis in the signed-in nav');
  check(await p.locator('nav').first().evaluate((n) => n.scrollWidth <= n.clientWidth), 'signed-in nav does not overflow at 1280px');
  await ctx.close();
}

{
  // Dashboard: true mission count, goal deletion through the confirm dialog.
  const { ctx, p, calls } = await signedInPage({
    profiles: { body: { id: '00000000-0000-4000-8000-000000000001', xp: 1234, level: 3, streak: 4 } },
    learning_goals: { body: [{ id: 'g1', title: 'Order coffee in Spanish', category: 'General', target: 'New Milestone', progress: 30 }] },
    'HEAD retrieval_sessions': { range: '*/12' },
    'HEAD mission_logs': { range: '*/5' },
    'DELETE learning_goals': { status: 204, body: null },
  });
  await p.goto(BASE + '/dashboard', { waitUntil: 'domcontentloaded' });
  await p.getByText('Order coffee in Spanish').waitFor({ timeout: 8000 }).catch(() => {});
  const statText = await p.locator('main').innerText();
  check(/\b17\b[\s\S]{0,40}missions? (done|completed|logged)/i.test(statText), 'dashboard counts all 17 logged missions, not the 5+5 recent rows');

  const del = p.getByRole('button', { name: 'Delete' }).first();
  if ((await del.count()) > 0) {
    await del.focus();
    await p.keyboard.press('Enter');
  }
  const dialog = p.getByRole('dialog');
  await dialog.waitFor({ timeout: 3000 }).catch(() => {});
  const focusInside = await p.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
  check((await dialog.count()) === 1 && focusInside, 'deleting a goal opens a confirm dialog with focus inside');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
  check((await dialog.count()) === 0 && !calls.includes('DELETE learning_goals'), 'Esc cancels the delete without calling the server');
  if ((await del.count()) > 0) {
    await del.focus();
    await p.keyboard.press('Enter');
    await dialog.getByRole('button', { name: 'Delete' }).click().catch(() => {});
    await p.waitForTimeout(500);
  }
  check(calls.includes('DELETE learning_goals'), 'confirming the dialog deletes the goal');
  check(await p.getByText('Goal deleted.').isVisible().catch(() => false), 'a success toast confirms the delete');
  await ctx.close();
}

// --- Missions: conversation, resume, errors, completion ---
const UUID_REAL = '11111111-1111-4111-8111-111111111111';
const UUID_GONE = '22222222-2222-4222-8222-222222222222';
const UUID_LONG = '33333333-3333-4333-8333-333333333333';
const LONG_TITLE = 'Explaining a complicated insurance claim about a delayed international shipment of spare parts';
const SCENARIOS = [
  { id: UUID_REAL, title: 'Allergy at table 4', description: 'A guest says they have a nut allergy.', task: 'Reassure the guest and offer a safe dish.', difficulty: 'B1', path: 'Job', role: 'Executive Chef', category: 'Kitchen' },
  { id: UUID_LONG, title: LONG_TITLE, description: 'Call the insurer and explain the problem.', difficulty: 'B1', path: 'Job', role: 'Executive Chef', category: 'Admin' },
  { id: '44444444-4444-4444-8444-444444444444', title: 'Ordering Coffee', description: 'Order a coffee.', difficulty: 'A1', path: 'Direct', category: 'Social' },
];
const missionRest = {
  'GET retrieval_scenarios': (url) => {
    const eq = url.searchParams.get('id');
    return { body: eq ? SCENARIOS.filter((x) => `eq.${x.id}` === eq) : SCENARIOS, range: `0-${SCENARIOS.length - 1}/${SCENARIOS.length}` };
  },
  'POST retrieval_sessions': { status: 201, body: { id: 'sess-1' } },
  'PATCH retrieval_sessions': { status: 204, body: null },
  'POST retrieval_logs': { status: 201, body: null },
  'POST award_xp': { body: [{ xp: 1284, level: 3, streak: 4, awarded: 50 }] },
  profiles: { body: { id: '00000000-0000-4000-8000-000000000001', xp: 1234, level: 3, streak: 4 } },
};
{
  let aiMode = 'ok';
  const turn = { reply: 'R1', feedback: 'Good', xp: 25, hints: ['H1', 'H2'] };
  const { ctx, p, aiCalls } = await signedInPage(missionRest, async () => {
    await new Promise((r) => setTimeout(r, 400));
    return aiMode === 'quota' ? { status: 429, body: { error: { code: 'quota', message: 'limit' } } } : { body: { data: turn } };
  });
  const body = () => p.locator('main').innerText();
  const box = () => p.getByLabel('Your reply (English)');

  // 1. Open a mission.
  await p.goto(`${BASE}/missions/${UUID_REAL}`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  let text = await body();
  check(text.includes('Allergy at table 4') && text.includes('TURN 1 / 7') && text.includes('You start!'), 'mission opens with its title, TURN 1 / 7 and "You start!"');
  check((await p.title()) === 'Allergy at table 4 · PolyGo', `mission page title is "<title> · PolyGo" (got "${await p.title()}")`);
  check(await p.locator('[role="img"][aria-label="Turn 1 of 7"]').count() === 1, 'turn pips are labelled "Turn 1 of 7"');

  // 2. Send with Enter.
  await box().fill('Hello, how can I help?');
  await box().press('Enter');
  await p.waitForTimeout(1200);
  text = await body();
  check(text.includes('R1') && text.includes('TURN 2 / 7'), 'Enter sends; the reply and TURN 2 / 7 appear');
  check(await p.getByRole('button', { name: 'H1' }).count() === 1, 'suggested replies from the answer are shown');

  // 3. Refresh keeps the conversation.
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  text = await body();
  check(text.includes('R1') && text.includes('TURN 2 / 7'), 'refresh keeps the conversation and the turn');

  // 4. Double submit and IME Enter.
  const before = aiCalls.length;
  await box().fill('We have nut-free pasta.');
  await p.getByRole('button', { name: 'Send' }).dblclick();
  await p.waitForTimeout(1200);
  check(aiCalls.length === before + 1, `double-clicking Send makes one AI call (made ${aiCalls.length - before})`);
  const beforeIme = aiCalls.length;
  await box().fill('こんにちは');
  await box().dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true });
  await p.waitForTimeout(800);
  check(aiCalls.length === beforeIme, 'Enter while an IME is composing does not send');

  // 5. Quota mid-mission.
  aiMode = 'quota';
  await box().fill('Anything else?');
  await p.getByRole('button', { name: 'Send' }).click();
  await p.waitForTimeout(1200);
  check((await body()).includes("You've used today's AI turns. Your mission is saved, come back tomorrow."), 'quota mid-mission shows the mission quota message');
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  text = await body();
  check(text.includes('R1') && text.includes('Anything else?'), 'after a quota error and refresh the conversation and unsent message stay');
  aiMode = 'ok';

  // 6. Unknown scenarios go back to the picker.
  for (const id of [UUID_GONE, 'ai-nope']) {
    await p.goto(`${BASE}/missions/${id}`, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1500);
    const gone = new URL(p.url()).pathname === '/missions'
      && (await p.locator('body').innerText()).includes("That mission isn't available any more. Pick another one.");
    check(gone, `unknown mission ${id} returns to /missions with a notice`);
  }

  // 7. A corrupt record starts a fresh mission.
  const errorsBefore = pageErrors.length;
  await p.evaluate(() => sessionStorage.setItem('polygo:mission:v1', '{bad'));
  await p.goto(`${BASE}/missions/${UUID_REAL}`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  check((await body()).includes('TURN 1 / 7') && pageErrors.length === errorsBefore, 'a corrupt saved mission starts a fresh one without errors');

  // 8. Last turn completes the mission.
  await p.evaluate(() => {
    const r = JSON.parse(sessionStorage.getItem('polygo:mission:v1'));
    r.turnsLeft = 1;
    sessionStorage.setItem('polygo:mission:v1', JSON.stringify(r));
  });
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  await box().fill('Thank you, enjoy your meal.');
  await p.getByRole('button', { name: 'Send' }).click();
  await p.waitForTimeout(2000);
  text = await body();
  check(text.includes('MISSION COMPLETE') && text.includes('+50 XP'), 'the last turn shows MISSION COMPLETE and +50 XP');
  await ctx.close();
}
{
  // 9. A 90-character title fits a phone.
  const { ctx, p } = await signedInPage(missionRest, async () => ({ body: { data: { reply: 'R', feedback: 'F', xp: 10, hints: [] } } }), 375);
  await p.goto(`${BASE}/missions/${UUID_LONG}`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  const fits = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  check(fits && (await p.locator('main').innerText()).includes('TURN 1 / 7'), 'a long mission title fits a 375px screen');
  await ctx.close();
}

// --- Mission picker ---
{
  const PICKER = [
    { id: '44444444-4444-4444-8444-444444444444', title: 'Ordering Coffee', description: 'Order a coffee.', difficulty: 'A1', path: 'Direct', category: 'Social' },
    { id: '55555555-5555-4555-8555-555555555555', title: 'Passport control', description: 'Answer the officer.', difficulty: 'B1', path: 'Direct', category: 'Travel' },
    { id: UUID_REAL, title: 'Allergy at table 4', description: 'A guest says they have a nut allergy.', difficulty: 'B1', path: 'Job', role: 'Executive Chef', category: 'Kitchen' },
    { id: '66666666-6666-4666-8666-666666666666', title: 'Cockpit check', description: 'Run the checklist.', difficulty: 'B1', path: 'Job', role: 'Airline Pilot', category: 'Flight' },
    { id: UUID_LONG, title: LONG_TITLE, description: 'Call the insurer.', difficulty: 'A1', path: 'Direct', category: 'Admin' },
  ];
  const rest = { ...missionRest, 'GET retrieval_scenarios': (url) => {
    const eq = url.searchParams.get('id');
    return { body: eq ? PICKER.filter((x) => `eq.${x.id}` === eq) : PICKER };
  } };
  const generated = [1, 2, 3].map((n) => ({ title: `Fresh mission ${n}`, description: `New idea ${n}.` }));
  const { ctx, p, aiCalls } = await signedInPage(rest, async (task) => (task === 'mission-scenarios'
    ? { body: { data: generated } } : { body: { data: { reply: 'R', feedback: 'F', xp: 10, hints: [] } } }));
  const main = () => p.locator('main').innerText();

  await p.goto(`${BASE}/missions`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  let text = await main();
  check(text.includes('Pick a mission'), 'missions shows "Pick a mission"');
  check(text.includes('2 missions for Daily life · A1'), 'the count line reads "2 missions for Daily life · A1" by default');

  await p.getByRole('button', { name: 'B1', exact: true }).click();
  await p.getByRole('button', { name: 'Work', exact: true }).click();
  await p.waitForTimeout(300);
  const roles = await p.getByLabel('Role').locator('option').allInnerTexts();
  check(roles[0] === 'Airline Pilot', `roles are listed A–Z (first: ${roles[0]})`);
  check((await main()).includes('1 mission for Airline Pilot · B1'), 'the count line names the role on the Work track');
  await p.getByLabel('Role').selectOption('Executive Chef');
  await p.waitForTimeout(300);
  check(await p.getByRole('button', { name: 'Start Allergy at table 4' }).count() === 1, 'choosing a role shows its missions');
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  check(await p.getByRole('button', { name: 'Start Allergy at table 4' }).count() === 1
    && await p.getByRole('button', { name: 'B1', exact: true }).getAttribute('aria-pressed') === 'true', 'filters survive a refresh');

  await p.getByRole('button', { name: 'Start Allergy at table 4' }).click();
  await p.waitForTimeout(1500);
  check(new URL(p.url()).pathname === `/missions/${UUID_REAL}` && (await main()).includes('TURN 1 / 7'), 'Start opens the mission address');
  await p.getByRole('link', { name: 'Back to missions' }).click();
  await p.waitForTimeout(1200);
  check((await main()).includes('Continue: Allergy at table 4'), 'the picker offers to continue the unfinished mission');

  const before = aiCalls.length;
  await p.getByRole('button', { name: /Find me new missions/ }).click();
  await p.waitForTimeout(1500);
  check(aiCalls.length === before + 1 && aiCalls.at(-1).task === 'mission-scenarios', 'Find me new missions asks the AI once');
  check(await p.getByText('NEW', { exact: true }).count() === 3, 'three new AI missions appear with a NEW chip');
  const firstCard = await p.locator('[data-mission-card]').first().innerText();
  check(firstCard.includes('Fresh mission'), 'new AI missions are listed first');

  await p.goto(`${BASE}/missions?tab=tests`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1200);
  check(await p.getByRole('tab', { name: 'Practice tests' }).getAttribute('aria-selected') === 'true', '?tab=tests opens the Practice tests tab');
  await p.getByRole('tab', { name: 'Practice tests' }).focus();
  await p.keyboard.press('ArrowLeft');
  await p.waitForTimeout(300);
  check(await p.getByRole('tab', { name: 'Missions' }).getAttribute('aria-selected') === 'true', 'arrow keys move between tabs');

  const stale = [];
  for (const path of ['/missions', '/missions?tab=tests', `/missions/${UUID_REAL}`]) {
    await p.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1200);
    const t = await p.locator('body').innerText();
    for (const w of ['Global Progress', 'SECURE LINK', 'ABORT MISSION']) if (t.includes(w)) stale.push(`${path}: ${w}`);
  }
  check(stale.length === 0, `no leftover old mission wording${stale.length ? ': ' + stale.join(', ') : ''}`);
  await ctx.close();
}
await fitsPhone('/missions');

{
  // Poly lives in the page: no page shows a Poly fixed to the viewport.
  const fixedPoly = (pg) => pg.evaluate(() => [...document.querySelectorAll('[data-poly]')].some((svg) => {
    for (let n = svg; n && n !== document.body; n = n.parentElement) {
      if (getComputedStyle(n).position === 'fixed') return true;
    }
    return false;
  }));
  const pages = [];
  for (const path of ['/', '/missions', '/explorer', '/pricing']) {
    await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    pages.push([path, await fixedPoly(page)]);
    if (path === '/explorer') check((await page.locator('[data-poly]').count()) > 0, 'explorer shows Poly in the page');
  }
  const { ctx, p } = await signedInPage({ profiles: { body: { id: '00000000-0000-4000-8000-000000000001', xp: 1234, level: 3, streak: 4 } } });
  for (const path of ['/vocabulary', '/dashboard']) {
    await p.goto(BASE + path, { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(1200);
    pages.push([path, await fixedPoly(p)]);
    check((await p.locator('[data-poly]').count()) > 0, `${path} shows Poly in the page`);
  }
  await ctx.close();
  const bad = pages.filter(([, fixed]) => fixed).map(([path]) => path);
  check(bad.length === 0, `no page shows a fixed Poly${bad.length ? ': ' + bad.join(', ') : ''}`);
}

check(dialogs.length === 0, `no browser alert/confirm/prompt dialogs${dialogs.length ? ': ' + dialogs.join(' | ') : ''}`);
check(pageErrors.length === 0, `no uncaught page errors${pageErrors.length ? ': ' + pageErrors.join(' | ') : ''}`);
await browser.close();

if (failures.length) {
  console.error(`smoke: ${failures.length} check(s) failed`);
  process.exit(1);
}
console.log('smoke: all checks passed');
