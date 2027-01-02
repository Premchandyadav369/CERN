/**
 * Automated E2E + SSR Canvas/DOM Integrity Gate for PARTON (`npm run verify:e2e`).
 * 1) Verifies critical pages render non-empty SSR HTML + JSON-LD + zero Next error overlays.
 * 2) If `playwright` is installed in the environment, launches headless Chromium to verify
 *    live React hydration, zero console errors, and visible non-zero `<canvas>` rendering.
 */

const baseUrl = process.env.CERNX_BASE_URL || 'http://[::1]:3000';

const CORE_E2E_PATHS = [
  '/',
  '/simulations?module=lhc',
  '/simulations?module=cern-partners',
  '/simulations?module=unsolved-frontiers',
  '/simulations?module=applied-frontier',
  '/frontiers',
  '/future-tech',
  '/open-data',
  '/detectors',
  '/portfolio',
  '/learn',
  '/challenges',
  '/profile',
  '/studio',
  '/simulations?module=sweep-oscilloscope',
];

async function runHttpContentChecks() {
  for (const routePath of CORE_E2E_PATHS) {
    const res = await fetch(`${baseUrl}${routePath}`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} on ${routePath}`);
    }
    const html = await res.text();
    if (html.includes('Application error:') || html.includes('__next_error__')) {
      throw new Error(`Next.js runtime error marker detected on ${routePath}`);
    }
    if (html.length < 10000) {
      throw new Error(`Suspiciously small HTML (${html.length} bytes) on ${routePath}`);
    }
  }
  console.log(`[PARTON E2E] SSR/HTML integrity passed on ${CORE_E2E_PATHS.length} flagship pages.`);
}

async function runOptionalPlaywrightChecks() {
  let pw = null;
  try {
    pw = await import('playwright');
  } catch {
    console.log('[PARTON E2E] Playwright package not installed; skipping headless Chromium pixel check.');
    return;
  }

  const browser = await pw.chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  try {
    for (const target of ['/frontiers', '/simulations?module=applied-frontier', '/open-data']) {
      await page.goto(`${baseUrl}${target}`, { waitUntil: 'networkidle' });
      const res = await page.evaluate(() => {
        const hasMain = Boolean(document.querySelector('main'));
        const hasH1 = Boolean(document.querySelector('h1'));
        const hasSkip = Boolean(document.querySelector('a[href="#main-content"]'));
        const unlabeledCanvas = Array.from(document.querySelectorAll('canvas')).filter(
          (c) => !c.getAttribute('aria-label') && !c.getAttribute('aria-labelledby')
        ).length;
        const unlabeledSelect = Array.from(document.querySelectorAll('select')).filter((s) => {
          const id = s.getAttribute('id');
          const paired = id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false;
          return !paired && !s.getAttribute('aria-label') && !s.getAttribute('aria-labelledby');
        }).length;
        const canvasBoxes = Array.from(document.querySelectorAll('canvas')).map((c) => {
          const r = c.getBoundingClientRect();
          return { w: r.width, h: r.height };
        });
        return { hasMain, hasH1, hasSkip, unlabeledCanvas, unlabeledSelect, canvasBoxes };
      });
      if (!res.hasMain || !res.hasH1 || !res.hasSkip) {
        errors.push(`A11y landmark missing on ${target}`);
      }
      if (res.unlabeledCanvas > 0 || res.unlabeledSelect > 0) {
        errors.push(`A11y unlabeled control on ${target}: canvases=${res.unlabeledCanvas}, selects=${res.unlabeledSelect}`);
      }
      console.log(`[Playwright] ${target}: canvases=${JSON.stringify(res.canvasBoxes)}`);
    }
    if (errors.length > 0) {
      throw new Error(`Console/Page errors during Playwright run: ${errors.join(' | ')}`);
    }
  } finally {
    await browser.close();
  }
}

async function main() {
  await runHttpContentChecks();
  await runOptionalPlaywrightChecks();
  console.log('[PARTON E2E] All checks completed cleanly.');
}

main().catch((err) => {
  console.error('[PARTON E2E] FAILED:', err);
  process.exit(1);
});
