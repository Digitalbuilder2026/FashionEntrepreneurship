// GOOD: Playwright Library smoke test — serve locally, phone viewport, zero console errors, no image uploads.
const http = require('http'); const assert = require('node:assert'); const { chromium, devices } = require('playwright');
const html = `<!doctype html><title>Sketch-to-Clean</title><button id="scan" disabled>Scan</button>
<script>setTimeout(() => { document.getElementById('scan').disabled = false; }, 200);</script>`;   // stands in for "engine ready"
const server = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html' }); r.end(html); }).listen(0, async () => {
  const browser = await chromium.launch(); const errors = [], uploads = [];
  try {
    const context = await browser.newContext(devices['iPhone 13']);
    const page = await context.newPage();
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (req) => ['POST', 'PUT'].includes(req.method()) && uploads.push(req.url()));
    await page.goto(`http://localhost:${server.address().port}/`);
    await page.waitForFunction(() => !document.getElementById('scan').disabled, null, { timeout: 45000 }); // no auto-wait in Library
    assert.strictEqual(await page.title(), 'Sketch-to-Clean');
    assert.deepStrictEqual(errors, [], 'console errors'); assert.deepStrictEqual(uploads, [], 'uploads');
    console.log('PASS loads on a phone viewport, Scan enabled, 0 console errors, 0 uploads');
    await context.close();
  } catch (e) { console.error('FAIL', e.message); process.exitCode = 1; }
  finally { await browser.close(); server.close(); }
});
