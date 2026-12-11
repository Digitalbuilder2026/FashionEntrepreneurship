// Main-thread glue: UI states, scanner client, library. Never calls cv.* (hard rule 1).
import { createScanner } from './scanner-client.js';
import * as db from './db.js';

const $ = (id) => document.getElementById(id);
const COPY = {
  'loading-cv': 'Loading the vision engine… first visit only.',
  ready: 'Ready. Take or choose a photo of a sketch.',
  working: 'Cleaning the sketch…',
  done: 'Done. Check the result, then save it.',
  error: "Couldn't clean that photo. Try one with the whole page in view.",
  fatal: "The scanner didn't start. Check your connection, then try again.",
  blocked: 'Sketch-to-Clean is open in another tab. Close it to continue.',
};
const STAGES = { decode: 'Reading the photo…', edges: 'Finding the page…', warp: 'Straightening the page…', threshold: 'Cleaning the lines…', clean: 'Cleaning the lines…', encode: 'Almost done…' };

let current = null;            // { original, result, thumb, meta, name }
const urls = new Set();        // object URLs to revoke
const objectURL = (blob) => { const u = URL.createObjectURL(blob); urls.add(u); return u; };
const revokeAll = () => { urls.forEach(URL.revokeObjectURL); urls.clear(); };

function setState(state, text) {
  document.body.dataset.state = state;
  $('status-text').textContent = text ?? COPY[state] ?? '';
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
    setState('error', e?.message === 'timeout' ? 'That took too long. Try a smaller photo.' : COPY.error);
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
  note.textContent = "Couldn't find the page edges, so the whole photo was used. Try a darker surface.";
  $('save').disabled = false;
  $('save').textContent = 'Save scan';
  $('review').hidden = false;
  $('review').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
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
  scanBlob(await res.blob(), `Sample sketch ${n}`);
});
$('retry').addEventListener('click', () => { scanner.restart(); boot(); });
$('again').addEventListener('click', () => { $('review').hidden = true; revokeAll(); current = null; setState('ready'); $('capture').scrollIntoView(); $('file-take').focus(); });

$('save').addEventListener('click', async () => {
  if (!current) return;
  const name = $('scan-name').value.trim() || 'Untitled sketch';
  $('save').disabled = true;
  try {
    await db.addScan({ name, createdAt: Date.now(), original: current.original, result: current.result, thumb: current.thumb, meta: current.meta });
    $('save').textContent = 'Saved';
    $('status-text').textContent = 'Saved.';
    await renderLibrary();
  } catch (e) {
    console.warn(e); $('save').disabled = false;
    setState('error', e?.name === 'QuotaExceededError' ? 'Not enough space to save. Delete old scans, then try again.' : "Couldn't save. Try again.");
  }
});

const libUrls = new Set();
async function renderLibrary() {
  libUrls.forEach(URL.revokeObjectURL); libUrls.clear();
  const scans = await db.listScans();
  const grid = $('library-grid'); grid.replaceChildren();
  $('library-empty').hidden = scans.length > 0;
  const fmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  for (const s of scans) {
    const li = document.createElement('li'); li.className = 'card';
    const img = document.createElement('img');
    const u = URL.createObjectURL(s.thumb || s.result); libUrls.add(u);
    img.src = u; img.alt = ''; img.loading = 'lazy';
    const title = document.createElement('h3'); title.textContent = s.name;
    const time = document.createElement('time'); time.dateTime = new Date(s.createdAt).toISOString(); time.textContent = fmt.format(s.createdAt);
    const open = document.createElement('button'); open.className = 'button'; open.type = 'button'; open.textContent = 'Open';
    open.setAttribute('aria-label', `Open ${s.name}`);
    open.onclick = async () => { const full = await db.getScan(s.id); current = { ...full }; showReview(); $('save').disabled = true; $('save').textContent = 'Saved'; setState('done'); $('review-title').focus({ preventScroll: true }); };
    const del = document.createElement('button'); del.className = 'button destructive'; del.type = 'button'; del.textContent = 'Delete';
    del.setAttribute('aria-label', `Delete ${s.name}`);
    del.onclick = async () => { if (confirm(`Delete “${s.name}”? This can't be undone.`)) { await db.deleteScan(s.id); renderLibrary(); } };
    li.append(img, title, time, open, del); grid.append(li);
  }
  const est = await db.estimate?.().catch(() => null);
  if (est?.quota) $('storage-note').textContent = `Using ${(est.usage / 1e6).toFixed(1)} MB of ${(est.quota / 1e9).toFixed(1)} GB available on this device.`;
}

$('reset').addEventListener('click', async () => {
  if (!confirm('Reset app data? This deletes every saved scan on this device.')) return;
  scanner.terminate();
  const r = await db.resetAppData();
  if (r?.blocked) { setState('error', COPY.blocked); return; }
  location.reload();
});

db.openDB({
  onBlocked: () => setState('error', COPY.blocked),
  onVersionChange: () => setState('error', 'Sketch-to-Clean was updated in another tab. Reload this page.'),
}).then(renderLibrary).catch((e) => { console.warn(e); $('library-empty').querySelector('p').textContent = "Couldn't open the library. Try Reset app data below."; });
boot();
