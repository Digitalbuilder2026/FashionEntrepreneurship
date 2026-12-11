#!/usr/bin/env node
// i18n check for Sketch-to-Clean: static key/placeholder parity, then browser checks (Playwright Library, Chromium preinstalled).
// Run: NODE_PATH=$(npm root -g) node tests/i18n.js 2>&1 | tail -n 40
'use strict';
const fs = require('fs');
const net = require('net');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const SERVE = path.join(__dirname, 'serve-netlify.js');
const I18N_DIR = path.join(ROOT, 'i18n');
const en = JSON.parse(fs.readFileSync(path.join(I18N_DIR, 'en.json'), 'utf8'));
const KEEP = new Set(['Sketch-to-Clean', 'English', 'Español', 'Italiano', 'Français', 'Português', 'Русский', 'Atelier', 'Runway Noir', 'Tech Pack', 'Moodboard', 'Editorial', 'Download PNG']);

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.on('error', reject);
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolve(p)); });
  });
}

const placeholders = (s) => [...new Set(String(s).match(/\{[^{}]+\}/g) || [])].sort().join(' ');

// Static check: every i18n/*.json has exactly en.json's keys, with the same {placeholders} per key.
function staticCheck() {
  const enKeys = Object.keys(en).sort();
  const files = fs.readdirSync(I18N_DIR).filter((f) => f.endsWith('.json') && f !== 'en.json').sort();
  const problems = [];
  for (const f of files) {
    const dict = JSON.parse(fs.readFileSync(path.join(I18N_DIR, f), 'utf8'));
    const keys = Object.keys(dict).sort();
    const missing = enKeys.filter((k) => !(k in dict));
    const extra = keys.filter((k) => !(k in en));
    if (missing.length) problems.push(`${f} missing ${missing.length} key(s), e.g. ${missing.slice(0, 3).join(', ')}`);
    if (extra.length) problems.push(`${f} has ${extra.length} extra key(s), e.g. ${extra.slice(0, 3).join(', ')}`);
    for (const k of enKeys) {
      if (k in dict && placeholders(dict[k]) !== placeholders(en[k])) {
        problems.push(`${f} placeholder mismatch at ${k}: want [${placeholders(en[k])}] got [${placeholders(dict[k])}]`);
      }
    }
  }
  const ok = problems.length === 0;
  console.log(ok ? 'PASS' : 'FAIL', `static: ${files.length} locale files match en.json keys and placeholders`, ok ? '' : JSON.stringify(problems.slice(0, 10)));
  return ok ? 0 : 1;
}

(async () => {
  let bad = staticCheck();
  const PORT = await freePort();
  const srv = spawn(process.execPath, [SERVE, String(PORT)], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 700));
  let b;
  try {
    b = await chromium.launch();
    for (const [loc, want] of [['en-US', 'en'], ['es-MX', 'es'], ['it-IT', 'it'], ['fr-FR', 'fr'], ['pt-BR', 'pt'], ['ru-RU', 'ru'], ['de-DE', 'en']]) {
      const ctx = await b.newContext({ locale: loc, viewport: { width: 320, height: 800 } }); const pg = await ctx.newPage(); const errs = [];
      pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
      await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction(() => document.body.dataset.state === 'ready', null, { timeout: 60000 });
      await pg.setInputFiles('#file-choose', path.join(ROOT, 'samples', 'sketch-1.jpg')); await pg.waitForFunction(() => document.body.dataset.state === 'done');
      await pg.click('#save'); await pg.waitForSelector('#library-grid li');
      const r = await pg.evaluate(() => ({ lang: document.documentElement.lang, sel: document.getElementById('lang').value, title: document.title,
        hscroll: document.documentElement.scrollWidth > innerWidth,
        texts: [...document.querySelectorAll('#main *, #toolbar *, footer *')].filter((e) => e.offsetParent && e.children.length === 0 && e.textContent.trim()).map((e) => e.textContent.trim()) }));
      const englishLeft = want === 'en' ? [] : r.texts.filter((x) => Object.values(en).includes(x) && !KEEP.has(x));
      const ok = r.lang === want && r.sel === want && !r.hscroll && !errs.length && !englishLeft.length;
      if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', loc.padEnd(6), '->', r.lang, '|', r.title.slice(0, 40), ok ? '' : JSON.stringify({ hscroll: r.hscroll, englishLeft, errs }));
      if (loc === 'fr-FR') { // switch via menu: everything (incl. status, library buttons) re-translates and persists
        await pg.selectOption('#lang', 'ru'); await pg.waitForFunction(() => document.documentElement.lang === 'ru');
        const s = await pg.evaluate(() => [document.getElementById('status-text').textContent, document.querySelector('#library-grid .button').textContent, document.getElementById('save').textContent]);
        await pg.reload(); await pg.waitForFunction(() => document.body.dataset.state === 'ready', null, { timeout: 60000 });
        const kept = await pg.evaluate(() => document.documentElement.lang);
        const ok2 = kept === 'ru' && s.every((x) => /[а-яА-Я]/.test(x)); if (!ok2) bad++;
        console.log(ok2 ? 'PASS' : 'FAIL', 'switch fr->ru re-translates status/library/save and persists:', JSON.stringify(s), kept);
      }
      await ctx.close();
    }
    for (const page of ['how-it-works.html', 'resources.html']) { const ctx = await b.newContext({ locale: 'es-ES' }); const pg = await ctx.newPage(); await pg.goto(`http://localhost:${PORT}/${page}`); await pg.waitForTimeout(500);
      const r = await pg.evaluate(() => [document.documentElement.lang, document.querySelector('nav a').textContent, document.querySelector('main').lang]); const ok = r[0] === 'es' && r[1] !== 'Library' && r[2] === 'en'; if (!ok) bad++;
      console.log(ok ? 'PASS' : 'FAIL', page, 'nav in Spanish, article marked English', JSON.stringify(r)); await ctx.close(); }
  } finally {
    if (b) await b.close();
    srv.kill();
  }
  console.log(bad ? 'FAILURES ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
