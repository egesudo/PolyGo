// Full-page screenshots of the Phase 2 pages at four widths, against a running `vite preview`.
// Usage: node scripts/screenshots.mjs [baseUrl] [outDir]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.argv[2] ?? 'http://localhost:4173';
const OUT = process.argv[3] ?? 'docs/design/phase2-screens';
const PAGES = [['home', '/'], ['pricing', '/pricing'], ['auth', '/auth']];
const WIDTHS = [375, 768, 1280, 1440];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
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
  }
  await context.close();
}
await browser.close();
console.log(`screenshots: wrote ${PAGES.length * WIDTHS.length} files to ${OUT}`);
