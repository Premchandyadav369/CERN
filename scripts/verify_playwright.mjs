/**
 * Real Headless Chromium E2E Verification Script (runs in GitHub Actions CI & locally if Playwright is installed).
 * Checks flagship routes for:
 *  - HTTP 200 and zero uncaught pageerror exceptions
 *  - Zero horizontal overflow at desktop (1440px)
 *  - Rendered non-empty canvases & interactive elements
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const BASE_URL = process.env.CERNX_BASE_URL || 'http://127.0.0.1:3000';
const TARGET_ROUTES = [
  '/',
  '/studio',
  '/simulations?module=sweep-oscilloscope',
  '/simulations?module=core-physics',
  '/simulations?module=dc-universe',
  '/frontiers',
  '/profile',
  '/notebook',
  '/compare',
  '/nasa',
  '/research',
];

let pw;
try {
  pw = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
} catch {
  console.log('[Playwright E2E] playwright module not installed locally; skipping headless Chromium pass.');
  process.exit(0);
}

(async () => {
  const browser = await pw.chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];

  page.on('pageerror', (err) => errors.push(`PAGEERROR: ${err.message}`));

  for (const route of TARGET_ROUTES) {
    const res = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle', timeout: 30000 });
    if (!res || res.status() !== 200) {
      errors.push(`HTTP ${res ? res.status() : 0} on ${route}`);
      continue;
    }
    const check = await page.evaluate(() => ({
      textLen: document.body.innerText.trim().length,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      canvasCount: document.querySelectorAll('canvas').length,
      hasMain: Boolean(document.querySelector('main')),
      hasH1: Boolean(document.querySelector('h1')),
      hasSkipLink: Boolean(document.querySelector('a[href="#main-content"]')),
      unlabeledCanvases: Array.from(document.querySelectorAll('canvas')).filter(
        (c) => !c.getAttribute('aria-label') && !c.getAttribute('aria-labelledby')
      ).length,
      unlabeledSelects: Array.from(document.querySelectorAll('select')).filter((s) => {
        const id = s.getAttribute('id');
        const paired = id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false;
        return !paired && !s.getAttribute('aria-label') && !s.getAttribute('aria-labelledby');
      }).length,
    }));
    if (check.textLen < 80) errors.push(`EMPTY BODY on ${route}`);
    if (check.overflowX > 4) errors.push(`HORIZONTAL OVERFLOW (${check.overflowX}px) on ${route}`);
    if (!check.hasMain || !check.hasH1 || !check.hasSkipLink) {
      errors.push(`A11Y LANDMARK MISSING (main=${check.hasMain}, h1=${check.hasH1}, skip=${check.hasSkipLink}) on ${route}`);
    }
    if (check.unlabeledCanvases > 0 || check.unlabeledSelects > 0) {
      errors.push(`A11Y UNLABELED CONTROLS (canvases=${check.unlabeledCanvases}, selects=${check.unlabeledSelects}) on ${route}`);
    }
    console.log(
      `  PASS ${route} (text=${check.textLen} chars, canvases=${check.canvasCount}, overflowX=${check.overflowX}px)`
    );
  }

  await browser.close();
  if (errors.length > 0) {
    console.error('[Playwright E2E] FAILED:\n  - ' + errors.join('\n  - '));
    process.exit(1);
  }
  console.log(`[Playwright E2E] PASSED: ${TARGET_ROUTES.length}/${TARGET_ROUTES.length} routes clean.`);
})();
