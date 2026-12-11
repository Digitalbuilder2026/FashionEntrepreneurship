#!/usr/bin/env node
// Theme audit for Sketch-to-Clean (Playwright Library, Chromium preinstalled).
// Run: NODE_PATH=$(npm root -g) node tests/themes.js 2>&1 | tail -n 40
// Starts tests/serve-netlify.js on a free port (real netlify.toml headers, CSP included).
// Checks per theme:
//   - 3 pages (index, how-it-works, resources) at 390 px light and 1280 px dark:
//     WCAG contrast of every visible text element, 44 px targets, no horizontal scroll,
//     zero console/page errors, theme applied.
//   - review + library screens (scan sample, save) at 1280 px: same audit.
//   - theme picker switches and persists across reload.
'use strict';
const net = require('net');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const SERVE = path.join(__dirname, 'serve-netlify.js');
const SAMPLE = path.join(ROOT, 'samples', 'sketch-1.jpg');
const THEMES = ['default', 'atelier', 'noir', 'techpack', 'moodboard', 'editorial'];
const PAGES = ['index.html', 'how-it-works.html', 'resources.html'];
const VIEWS = [[390, 'light'], [1280, 'dark']];

let failures = 0;
const log = (line) => console.log(line);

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

// Runs inside the page. Returns contrast failures, small targets, horizontal scroll, active theme.
function audit() {
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  };
  const over = (top, bot) => [0, 1, 2].map((i) => top[i] * top[3] + bot[i] * (1 - top[3])).concat(1);
  const bgOf = (el, base) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
    }
    let col = base;
    for (let i = layers.length - 1; i >= 0; i--) col = over(layers[i], col);
    return col;
  };
  const L = (c) => {
    const v = c.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const fails = [];
  for (const el of document.querySelectorAll('h1,h2,h3,p,a,button,label,figcaption,select,option,li,time,span,input')) {
    if (!el.offsetParent || (!el.textContent.trim() && el.tagName !== 'INPUT')) continue;
    if ([...el.childNodes].every((n) => n.nodeType !== 3 || !n.textContent.trim()) && !['INPUT', 'SELECT'].includes(el.tagName)) continue;
    const cs = getComputedStyle(el);
    const fg = parse(cs.color); if (!fg) continue;
    const big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700);
    const bases = el.closest('#toolbar') ? [[0, 0, 0, 1], [255, 255, 255, 1]] : [[255, 255, 255, 1]];
    for (const base of bases) {
      const bg = bgOf(el, base);
      const r = ratio(over(fg, bg), bg);
      const need = big ? 3 : 4.5;
      if (r < need) fails.push(`${el.tagName}${el.id ? '#' + el.id : ''} "${el.textContent.trim().slice(0, 24)}" ${r.toFixed(2)}<${need}`);
    }
  }
  const small = [...document.querySelectorAll('.button,#toolbar a,#toolbar select,input[type=text]')]
    .filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44)
    .map((e) => e.id || e.textContent.trim().slice(0, 20));
  return {
    fails: [...new Set(fails)].slice(0, 8),
    small,
    hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    theme: document.documentElement.dataset.theme || 'default',
    font: getComputedStyle(document.querySelector('h1')).fontFamily.slice(0, 30),
  };
}

async function main() {
  const port = await freePort();
  const server = await startServer(port);
  const base = `http://localhost:${port}`;
  const browser = await chromium.launch();
  try {
    // 1. Every theme x 3 pages x (390 light, 1280 dark).
    for (const theme of THEMES) {
      for (const [width, scheme] of VIEWS) {
        for (const page of PAGES) {
          const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme });
          const errs = [];
          try {
            const pg = await ctx.newPage();
            pg.on('pageerror', (e) => errs.push(e.message));
            pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
            await pg.addInitScript((t) => localStorage.setItem('stc-theme', t), theme);
            await pg.goto(`${base}/${page}`);
            if (page === 'index.html') await pg.waitForFunction(() => document.body.dataset.state === 'ready', null, { timeout: 60000 });
            await pg.waitForTimeout(300);
            const r = await pg.evaluate(audit);
            const ok = !r.fails.length && !r.small.length && !r.hscroll && !errs.length && r.theme === theme;
            if (!ok) failures++;
            const label = `${theme.padEnd(9)} ${String(width).padEnd(4)} ${scheme.padEnd(5)} ${page.padEnd(17)}`;
            if (!ok) log(`FAIL ${label} ${JSON.stringify({ ...r, errs })}`);
            else log(`PASS ${label} h1:${r.font}`);
          } finally {
            await ctx.close();
          }
        }
      }
    }

    // 2. Review + library screens per theme (scan sample, save, audit).
    for (const theme of THEMES) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
      const errs = [];
      try {
        const pg = await ctx.newPage();
        pg.on('pageerror', (e) => errs.push(e.message));
        await pg.addInitScript((t) => localStorage.setItem('stc-theme', t), theme);
        await pg.goto(`${base}/`);
        await pg.waitForFunction(() => document.body.dataset.state === 'ready', null, { timeout: 60000 });
        await pg.setInputFiles('#file-choose', SAMPLE);
        await pg.waitForFunction(() => document.body.dataset.state === 'done', null, { timeout: 60000 });
        await pg.click('#save');
        await pg.waitForSelector('#library-grid li');
        await pg.waitForTimeout(400);
        const r = await pg.evaluate(audit);
        const ok = !r.fails.length && !r.small.length && !r.hscroll && !errs.length;
        if (!ok) failures++;
        if (!ok) log(`FAIL ${theme.padEnd(9)} review+library ${JSON.stringify({ ...r, errs })}`);
        else log(`PASS ${theme.padEnd(9)} review+library`);
      } finally {
        await ctx.close();
      }
    }

    // 3. Picker switches the theme and it persists across reload.
    const ctx = await browser.newContext();
    try {
      const pg = await ctx.newPage();
      await pg.goto(`${base}/`);
      await pg.selectOption('#theme', 'atelier');
      await pg.reload();
      const t = await pg.evaluate(() => [document.documentElement.dataset.theme, document.getElementById('theme').value]);
      if (t[0] === 'atelier' && t[1] === 'atelier') log('PASS picker switches and persists');
      else { failures++; log('FAIL picker ' + JSON.stringify(t)); }
    } finally {
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.kill();
  }
  log(failures ? `FAILURES: ${failures}` : 'ALL PASS');
  process.exitCode = failures ? 1 : 0;
}

main().catch((e) => { console.error('FAIL', e.message); process.exitCode = 1; });
