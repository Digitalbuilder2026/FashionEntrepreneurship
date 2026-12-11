// js/db.js - scan library storage (IndexedDB). No UI code: the UI passes callbacks and chooses the wording.
// DB `sketch-to-clean` v1: store `scans` (keyPath id, autoIncrement, index createdAt).
const DB_NAME = 'sketch-to-clean';
const DB_VERSION = 1;
const RESET_TIMEOUT_MS = 3000;

let dbp = null;          // cached open promise
let handlers = {};       // { onBlocked, onVersionChange, onClose, onQuota }
let persistAsked = false;

// Migrations: one `if (oldVersion < N)` block per version. Never edit an old block;
// to add v2, append a block below and bump DB_VERSION. Each block runs only for older DBs.
function upgrade(db, oldVersion /*, tx */) {
  if (oldVersion < 1) {
    db.createObjectStore('scans', { keyPath: 'id', autoIncrement: true })
      .createIndex('createdAt', 'createdAt');
  }
  // if (oldVersion < 2) { tx.objectStore('scans').createIndex(...); }
}

export function openDB(opts = {}) {
  handlers = { ...handlers, ...opts };
  return dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => upgrade(req.result, e.oldVersion, req.transaction);
    req.onblocked = () => handlers.onBlocked?.();
    req.onerror = () => { dbp = null; reject(req.error); };   // e.g. VersionError
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => { db.close(); dbp = null; handlers.onVersionChange?.(); };
      db.onclose = () => { dbp = null; handlers.onClose?.(); };
      resolve(db);
    };
  });
}

const done = (tx) => new Promise((res, rej) => {
  tx.oncomplete = () => res();
  tx.onerror = () => rej(tx.error);
  tx.onabort = () => rej(tx.error);
});
const request = (req) => new Promise((res, rej) => {
  req.onsuccess = () => res(req.result);
  req.onerror = () => rej(req.error);
});

function reportQuota(err) {
  if (err && err.name === 'QuotaExceededError') handlers.onQuota?.(err);
}

// rec: { name, createdAt?, original, result, thumb, meta }. Blobs must already be prepared. Returns the new id.
export async function addScan(rec) {
  const db = await openDB();
  const value = { ...rec, createdAt: rec.createdAt ?? Date.now() };
  delete value.id;
  let id;
  try {
    const tx = db.transaction('scans', 'readwrite');
    const req = tx.objectStore('scans').add(value);
    req.onsuccess = () => { id = req.result; };
    await done(tx);
  } catch (err) { reportQuota(err); throw err; }
  if (!persistAsked) {
    persistAsked = true;
    try { navigator.storage?.persist?.()?.catch?.(() => {}); } catch { /* ignore the answer */ }
  }
  return id;
}

// Newest first. Returns light records (thumb only, no original/result Blobs).
export async function listScans(limit = Infinity) {
  const db = await openDB();
  const out = [];
  const tx = db.transaction('scans');
  const cur = tx.objectStore('scans').index('createdAt').openCursor(null, 'prev');
  await new Promise((res, rej) => {
    cur.onsuccess = () => {
      const c = cur.result;
      if (!c || out.length >= limit) return res();
      const { id, name, createdAt, thumb, meta } = c.value;
      out.push({ id, name, createdAt, thumb, meta });
      c.continue();
    };
    cur.onerror = () => rej(cur.error);
  });
  return out;
}

export async function getScan(id) {
  const db = await openDB();
  return request(db.transaction('scans').objectStore('scans').get(id));
}

export async function renameScan(id, name) {
  const db = await openDB();
  const tx = db.transaction('scans', 'readwrite');
  const store = tx.objectStore('scans');
  let found = false;
  const get = store.get(id);
  get.onsuccess = () => {            // same transaction, no unrelated await in between
    if (!get.result) return;
    found = true;
    store.put({ ...get.result, name });
  };
  try { await done(tx); } catch (err) { reportQuota(err); throw err; }
  return found;
}

export async function deleteScan(id) {
  const db = await openDB();
  const tx = db.transaction('scans', 'readwrite');
  tx.objectStore('scans').delete(id);
  await done(tx);
}

export async function estimate() {
  if (!navigator.storage?.estimate) return { usage: 0, quota: 0 };
  const { usage = 0, quota = 0 } = await navigator.storage.estimate();
  return { usage, quota };
}

// Close, delete the DB, clear localStorage + CacheStorage. Never hangs:
// if another tab blocks the delete for > 3 s, resolves { blocked: true }.
export async function resetAppData() {
  const pending = dbp;
  dbp = null;
  if (pending) { try { (await Promise.race([pending, Promise.resolve(null)]))?.close(); } catch { /* ignore */ } }
  const outcome = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ blocked: true }), RESET_TIMEOUT_MS);
    const finish = (r) => { clearTimeout(timer); resolve(r); };
    let r;
    try { r = indexedDB.deleteDatabase(DB_NAME); } catch (e) { return finish({ blocked: false, error: String(e) }); }
    r.onsuccess = () => finish({ blocked: false });
    r.onerror = () => finish({ blocked: false, error: String(r.error) });
    // onblocked is not final: the delete proceeds once other tabs close; the timer decides.
  });
  try { localStorage.clear(); } catch { /* ignore */ }
  try { if (globalThis.caches) for (const k of await caches.keys()) await caches.delete(k); } catch { /* ignore */ }
  return outcome;
}

// Aliases for alternate names used in the docs.
export { addScan as saveScan, listScans as listThumbs, estimate as estimateStorage, resetAppData as deleteEverything };
