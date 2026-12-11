#!/usr/bin/env node
// End-to-end browser checks for Sketch-to-Clean (Playwright Library, Chromium preinstalled).
// Run: NODE_PATH=$(npm root -g) node tests/e2e.js 2>&1 | tail -n 40
// Starts tests/serve-netlify.js on a free port (real netlify.toml headers, CSP included).
'use strict';
const fs = require('fs');
const net = require('net');
const path = require('path');
const assert = require('node:assert');
const { spawn } = require('child_process');
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SERVE = path.join(__dirname, 'serve-netlify.js');
const SAMPLES = [path.join(ROOT, 'samples', 'sketch-1.jpg'), path.join(ROOT, 'samples', 'sketch-2.jpg')];
const SCAN_TIMEOUT = 60000;
const HEAP_LIMIT = 2 * 1024 * 1024;

let failures = 0;
const log = (line) => console.log(line);

async function check(name, fn) {
  try {
    const detail = await fn();
    log(`PASS ${name}${detail ? ' — ' + detail : ''}`);
  } catch (e) {
    failures++;
    log(`FAIL ${name} — ${String(e && e.message ? e.message : e).split('\n')[0]}`);
  }
}

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.on('error', reject);
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
  });
}

function startServer(port) {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, [SERVE, String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
    const timer = setTimeout(() => reject(new Error('server did not start')), 10000);
    proc.stdout.on('data', (d) => { if (String(d).includes('Serving')) { clearTimeout(timer); resolve(proc); } });
    proc.on('exit', (code) => { clearTimeout(timer); reject(new Error('server exited ' + code)); });
  });
}

// Init script: record every data-state value the app goes through, and count worker heap samples.
const INIT = `
  window.__stateLog = [];
  new MutationObserver(() => {
    const s = document.body && document.body.dataset.state;
    if (s && window.__stateLog[window.__stateLog.length - 1] !== s) window.__stateLog.push(s);
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-state'] });
  window.__heapSamples = 0;
  let __heap;
  Object.defineProperty(window, '__scannerHeap', {
    configurable: true,
    get() { return __heap; },
    set(v) { __heap = v; window.__heapSamples++; },
  });
`;

const state = (page) => page.evaluate(() => document.body.dataset.state);
const waitState = (page, s, timeout = SCAN_TIMEOUT) =>
  page.waitForFunction((x) => document.body.dataset.state === x, s, { timeout });
const cardCount = (page) => page.$$eval('#library-grid li', (els) => els.length);
const waitCards = (page, n, timeout = 15000) =>
  page.waitForFunction((x) => document.querySelectorAll('#library-grid li').length === x, n, { timeout });

async function scanFile(page, file, expectedHeapSamples) {
  const prev = await page.$eval('#img-after', (i) => i.getAttribute('src') || '');
  await page.setInputFiles('#file-choose', file);
  await page.waitForFunction((p) => {
    const img = document.getElementById('img-after');
    return document.body.dataset.state === 'done' && (img.getAttribute('src') || '') !== p;
  }, prev, { timeout: SCAN_TIMEOUT });
  await page.waitForFunction(() => {
    const img = document.getElementById('img-after');
    return img.complete && img.naturalWidth > 0;
  }, null, { timeout: 15000 });
  if (expectedHeapSamples) {
    await page.waitForFunction((k) => window.__heapSamples >= k, expectedHeapSamples, { timeout: 10000 });
  }
}

async function main() {
  const port = await freePort();
  const server = await startServer(port);
  const origin = `http://localhost:${port}`;
  const browser = await chromium.launch({ headless: true });
  const requests = [];
  const consoleErrors = [];
  let ctx13 = null;
  try {
    // ---- 1. iPhone 13: loading-cv -> ready, zero console errors, no outside requests
    ctx13 = await browser.newContext({ ...devices['iPhone 13'] });
    await ctx13.addInitScript(INIT);
    ctx13.on('request', (r) => requests.push(r.url()));
    const page = await ctx13.newPage();
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`console: ${m.text()}`); });
    page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
    page.on('dialog', (d) => d.accept().catch(() => {}));

    await check('1a iPhone 13: loading-cv -> ready within 60 s', async () => {
      await page.goto(`${origin}/`, { waitUntil: 'domcontentloaded' });
      await waitState(page, 'ready', 60000);
      const log = await page.evaluate(() => window.__stateLog);
      const iL = log.indexOf('loading-cv'), iR = log.indexOf('ready');
      assert.ok(iL !== -1 && iR > iL, `state log ${JSON.stringify(log)}`);
      return `states ${log.join(' -> ')}`;
    });
    await check('1b zero console errors on load (iPhone 13)', async () => {
      await page.waitForTimeout(500);
      assert.deepStrictEqual(consoleErrors, [], 'console errors');
      return '0 errors';
    });
    await check('1c no request leaves localhost', async () => {
      const bad = requests.filter((u) => !(u.startsWith(origin + '/') || u === origin || u.startsWith('data:') || u.startsWith('blob:')));
      assert.deepStrictEqual(bad, [], 'outside requests');
      return `${requests.length} requests, all local`;
    });

    // ---- 2. Scan both samples through #file-choose, then save
    for (const [i, file] of SAMPLES.entries()) {
      const n = i + 1;
      await check(`2.${n} scan sample-${n} via #file-choose: done, #img-after loaded, no fallback note`, async () => {
        await scanFile(page, file);
        assert.strictEqual(await state(page), 'done');
        const hidden = await page.$eval('#review-note', (e) => e.hidden);
        assert.ok(hidden, 'review-note visible (fallback used)');
        return `sketch-${n}.jpg`;
      });
      await check(`2.${n}s save sample-${n}`, async () => {
        await page.click('#save');
        await page.waitForFunction(() => document.getElementById('save').textContent.trim() === 'Saved', null, { timeout: 15000 });
        return 'Saved';
      });
    }

    // ---- 3. Reload -> 2 cards; Open shows review; Delete -> 1 card
    await check('3a reload: #library-grid has 2 cards', async () => {
      await page.reload({ waitUntil: 'domcontentloaded' });
      await waitState(page, 'ready', 60000);
      await waitCards(page, 2);
      return '2 cards';
    });
    await check('3b Open a card shows review', async () => {
      await page.click('#library-grid li:first-child button:has-text("Open")');
      await waitState(page, 'done', 15000);
      assert.strictEqual(await page.$eval('#review', (e) => e.hidden), false, '#review hidden');
      await page.waitForFunction(() => { const i = document.getElementById('img-after'); return i.complete && i.naturalWidth > 0; }, null, { timeout: 15000 });
      return 'review visible';
    });
    await check('3c Delete one card -> 1 card', async () => {
      await page.click('#library-grid li:first-child button:has-text("Delete")');
      await waitCards(page, 1);
      return '1 card left';
    });

    // ---- 4. ?debug=heap: 5 scans, worker heap growth <= 2 MB
    await check('4 ?debug=heap: 5 scans, worker heap growth <= 2 MB', async () => {
      await page.goto(`${origin}/?debug=heap`, { waitUntil: 'domcontentloaded' });
      await waitState(page, 'ready', 60000);
      const heaps = [];
      for (let k = 1; k <= 5; k++) {
        await scanFile(page, SAMPLES[(k - 1) % 2], k);
        heaps.push(await page.evaluate(() => window.__scannerHeap));
      }
      // Baseline is after scan 1 (first scan allocates the Wasm working set); growth is measured to scan 5.
      const growth = heaps[4] - heaps[0];
      const mb = (b) => (b / 1048576).toFixed(2);
      assert.ok(heaps.every((h) => typeof h === 'number'), `no heap samples: ${JSON.stringify(heaps)}`);
      assert.ok(growth <= HEAP_LIMIT, `growth ${mb(growth)} MB > 2 MB`);
      return `heap ${heaps.map(mb).join(' / ')} MB, growth ${mb(growth)} MB`;
    });

    // ---- 5. Reset app data (confirm accepted) -> library empty after reload
    await check('5 reset app data -> library empty after reload', async () => {
      await Promise.all([
        page.waitForEvent('load', { timeout: 60000 }),
        page.click('#reset'),
      ]);
      await waitState(page, 'ready', 60000);
      await page.waitForFunction(() => document.getElementById('library-empty').hidden === false, null, { timeout: 15000 });
      assert.strictEqual(await cardCount(page), 0, 'cards remain');
      return '0 cards';
    });
    await check('5b zero console errors across the whole iPhone run', async () => {
      assert.deepStrictEqual(consoleErrors, [], 'console errors');
      return '0 errors';
    });
    await ctx13.close();
    ctx13 = null;

    // ---- 6. Desktop 1280 px: no horizontal scroll; secondary pages 200 if they exist
    const ctxD = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    try {
      const pd = await ctxD.newPage();
      await check('6a desktop 1280 px: no horizontal scroll (index.html)', async () => {
        const r = await pd.goto(`${origin}/`, { waitUntil: 'domcontentloaded' });
        assert.strictEqual(r.status(), 200);
        await waitState(pd, 'ready', 60000);
        const over = await pd.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(over <= 0, `scrollWidth exceeds clientWidth by ${over}px`);
        return 'no horizontal overflow';
      });
      for (const f of ['how-it-works.html', 'resources.html']) {
        const exists = fs.existsSync(path.join(ROOT, f));
        if (!exists) { log(`SKIP 6 ${f} — not present yet`); continue; }
        await check(`6 ${f} returns 200`, async () => {
          const r = await pd.goto(`${origin}/${f}`, { waitUntil: 'domcontentloaded' });
          assert.strictEqual(r.status(), 200, `status ${r.status()}`);
          return '200';
        });
      }
    } finally {
      await ctxD.close();
    }
  } finally {
    if (ctx13) await ctx13.close().catch(() => {});
    await browser.close().catch(() => {});
    server.kill();
  }
  if (failures === 0) log('ALL PASS');
  else { log(`${failures} FAILED`); process.exitCode = 1; }
}

main().catch((e) => { console.log(`FAIL harness — ${e.message}`); process.exitCode = 1; });
