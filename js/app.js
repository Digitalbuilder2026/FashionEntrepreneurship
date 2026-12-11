// Main-thread glue: UI states, scanner client, library. Never calls cv.* (hard rule 1).
import { createScanner } from './scanner-client.js';
import * as db from './db.js';

const $ = (id) => document.getElementById(id);
// All visible text comes from i18n/<lang>.json through js/i18n.js (loaded in <head>).
await window.I18N?.ready;
const t = (key, vars) => (window.I18N ? window.I18N.t(key, vars) : key);
const lang = () => window.I18N?.lang || 'en';
const COPY = { 'loading-cv': 'status.loading', ready: 'status.ready', working: 'status.working', done: 'status.done', error: 'status.error', fatal: 'status.fatal', blocked: 'status.blocked' };
const STAGES = { decode: 'stage.decode', edges: 'stage.edges', warp: 'stage.warp', threshold: 'stage.threshold', clean: 'stage.threshold', encode: 'stage.encode' };
let statusKey = null;          // remembered so a language switch can re-translate the status line

let current = null;            // { original, result, thumb, meta, name }
const urls = new Set();        // object URLs to revoke
const objectURL = (blob) => { const u = URL.createObjectURL(blob); urls.add(u); return u; };
const revokeAll = () => { urls.forEach(URL.revokeObjectURL); urls.clear(); };

function setStatus(key) { statusKey = key; $('status-text').textContent = key ? t(key) : ''; }
function setState(state, key) {
  document.body.dataset.state = state;
  setStatus(key ?? COPY[state] ?? null);
  const busy = state === 'loading-cv' || state === 'working';
  document.body.setAttribute('aria-busy', String(busy));
  for (const el of document.querySelectorAll('#capture input, #capture button')) el.disabled = busy || state === 'fatal';
  $('retry').hidden = state !== 'fatal';
}

const scanner = createScanner({ debug: new URLSearchParams(location.search).get('debug') });

async function boot() {
  setState('loading-cv');
  try { await scanner.ready(); setState('ready'); }
  catch (e) { console.warn(e); setState('fatal'); $('retry').focus(); }
}

async function scanBlob(blob, name) {
  setState('working');
  try {
    const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
    const out = await scanner.scan(bitmap, {}, (stage) => setState('working', STAGES[stage] || COPY.working));
    current = { ...out, name };
    showReview();
    setState('done');
    $('review-title').focus({ preventScroll: true });
  } catch (e) {
    console.warn(e);
    setState('error', e?.message === 'timeout' ? 'status.timeout' : COPY.error);
  }
}

function showReview() {
  revokeAll();
  $('img-before').src = objectURL(current.original);
  $('img-after').src = objectURL(current.result);
  $('download').href = $('img-after').src;
  $('download').download = `${current.name || 'sketch'}.png`;
  $('scan-name').value = current.name;
  const note = $('review-note');
  note.hidden = !current.meta?.usedFallback;
  note.textContent = t('review.fallback');
  setSaveButton(false);
  $('review').hidden = false;
  $('review').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

function setSaveButton(saved) {
  $('save').disabled = saved; $('save').dataset.saved = saved ? '1' : '';
  $('save').textContent = t(saved ? 'review.savedButton' : 'review.save');
}
const baseName = (file) => (file.name || 'Sketch').replace(/\.[^.]+$/, '').slice(0, 80);
for (const id of ['file-take', 'file-choose']) {
  $(id).addEventListener('change', (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (file) scanBlob(file, baseName(file));
  });
}
$('sample').addEventListener('click', async () => {
  const n = Math.random() < 0.5 ? 1 : 2;
  const res = await fetch(`samples/sketch-${n}.jpg`);
  scanBlob(await res.blob(), t('name.sample', { n }));
});
$('retry').addEventListener('click', () => { scanner.restart(); boot(); });
$('again').addEventListener('click', () => { $('review').hidden = true; revokeAll(); current = null; setState('ready'); $('capture').scrollIntoView(); $('file-take').focus(); });

$('save').addEventListener('click', async () => {
  if (!current) return;
  const name = $('scan-name').value.trim() || t('name.untitled');
  $('save').disabled = true;
  try {
    await db.addScan({ name, createdAt: Date.now(), original: current.original, result: current.result, thumb: current.thumb, meta: current.meta });
    setSaveButton(true);
    setStatus('status.saved');
    await renderLibrary();
  } catch (e) {
    console.warn(e); $('save').disabled = false;
    setState('error', e?.name === 'QuotaExceededError' ? 'status.quota' : 'status.saveFailed');
  }
});

const libUrls = new Set();
async function renderLibrary() {
  libUrls.forEach(URL.revokeObjectURL); libUrls.clear();
  const scans = await db.listScans();
  const grid = $('library-grid'); grid.replaceChildren();
  $('library-empty').hidden = scans.length > 0;
  const fmt = new Intl.DateTimeFormat(lang(), { dateStyle: 'medium', timeStyle: 'short' });
  for (const s of scans) {
    const li = document.createElement('li'); li.className = 'card';
    const img = document.createElement('img');
    const u = URL.createObjectURL(s.thumb || s.result); libUrls.add(u);
    img.src = u; img.alt = ''; img.loading = 'lazy';
    const title = document.createElement('h3'); title.textContent = s.name;
    const time = document.createElement('time'); time.dateTime = new Date(s.createdAt).toISOString(); time.textContent = fmt.format(s.createdAt);
    const open = document.createElement('button'); open.className = 'button'; open.type = 'button'; open.textContent = t('library.open');
    open.setAttribute('aria-label', t('library.openLabel', { name: s.name }));
    open.onclick = async () => { const full = await db.getScan(s.id); current = { ...full }; showReview(); setSaveButton(true); setState('done'); $('review-title').focus({ preventScroll: true }); };
    const del = document.createElement('button'); del.className = 'button destructive'; del.type = 'button'; del.textContent = t('library.delete');
    del.setAttribute('aria-label', t('library.deleteLabel', { name: s.name }));
    del.onclick = async () => { if (confirm(t('library.deleteConfirm', { name: s.name }))) { await db.deleteScan(s.id); renderLibrary(); } };
    li.append(img, title, time, open, del); grid.append(li);
  }
  const est = await db.estimate?.().catch(() => null);
  const num = new Intl.NumberFormat(lang(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  if (est?.quota) $('storage-note').textContent = t('settings.storage', { used: num.format(est.usage / 1e6), total: num.format(est.quota / 1e9) });
}

$('reset').addEventListener('click', async () => {
  if (!confirm(t('settings.resetConfirm'))) return;
  scanner.terminate();
  const r = await db.resetAppData();
  if (r?.blocked) { setState('error', COPY.blocked); return; }
  location.reload();
});

db.openDB({
  onBlocked: () => setState('error', COPY.blocked),
  onVersionChange: () => setState('error', 'status.updated'),
}).then(renderLibrary).catch((e) => { console.warn(e); const p = $('library-empty').querySelector('p'); p.dataset.i18n = 'library.openFailed'; p.textContent = t('library.openFailed'); });
// Language switch: static text is handled by i18n.js; re-translate the dynamic parts here.
window.I18N?.onChange(() => {
  setStatus(statusKey);
  if (!$('review').hidden) { $('save').textContent = t($('save').dataset.saved ? 'review.savedButton' : 'review.save'); $('review-note').textContent = t('review.fallback'); }
  renderLibrary().catch(() => {});
});
boot();
