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

check(pageErrors.length === 0, `no uncaught page errors${pageErrors.length ? ': ' + pageErrors.join(' | ') : ''}`);
await browser.close();

if (failures.length) {
  console.error(`smoke: ${failures.length} check(s) failed`);
  process.exit(1);
}
console.log('smoke: all checks passed');
