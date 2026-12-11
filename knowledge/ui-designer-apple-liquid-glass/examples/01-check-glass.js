// Proves examples/01: glass on toolbar only, 44px targets, solid fallback under prefers-contrast: more.
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 390, height: 700 } });
  await page.goto('file://' + path.join(__dirname, '01-glass-toolbar.html'));
  const read = () => page.evaluate(() => {
    const cs = (s) => getComputedStyle(document.querySelector(s));
    return { toolbar: cs('.toolbar').backdropFilter, toolbarBg: cs('.toolbar').backgroundColor, canvas: cs('.sketch').backdropFilter,
             minTarget: Math.min(...[...document.querySelectorAll('.toolbar button')].map((b) => Math.min(b.offsetWidth, b.offsetHeight))) };
  });
  const normal = await read(); await page.emulateMedia({ contrast: 'more' }); const high = await read();
  console.log('normal', normal); console.log('contrast:more', high);
  if (!normal.toolbar.includes('blur') || normal.canvas !== 'none' || normal.minTarget < 44) throw new Error('glass rules broken');
  if (high.toolbar !== 'none' || high.toolbarBg !== 'rgb(245, 245, 247)') throw new Error('no solid fallback');
  console.log('PASS glass on nav only; 44px targets; solid toolbar when more contrast is requested');
  await browser.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
