# 03 — Storing scans, settings and history in IndexedDB

IndexedDB is the browser's built-in **asynchronous, transactional, same-origin** database. It stores anything the structured-clone algorithm can copy, **including `Blob`s**, so the original photo and the cleaned PNG are stored directly, with no base64. It is also available inside Web Workers. Don't use localStorage for images: it is synchronous, strings only, and limited to about 5 MiB.

## 1. Schema (version 1)

Database `sketch-to-clean`, version `1`:

| Object store | keyPath | Indexes | Value |
|--------------|---------|---------|-------|
| `scans` | `id` (string, `crypto.randomUUID()`) | `createdAt` | `{ id, createdAt, title, original: Blob(jpeg), result: Blob(png), thumb: Blob(jpeg), width, height, corners, usedFallback, settings }` |
| `settings` | (out-of-line key, e.g. `'prefs'`) | — | `{ cannyLow, cannyHigh, blockSize, C, maxSide, theme }` |
| `history` | `id` (autoIncrement) | `at`, `scanId` | `{ at, action: 'scan'|'export'|'delete'|'rename', scanId, ms }`. Feeds the "How it works" metrics and the 20-image test log |

Design tips:
- Keep the **thumbnail** separate so the gallery never loads full-size Blobs.
- Keep **one scan per record** (original + result together) so each write is one self-consistent transaction.
- Store `settings` used per scan for reproducibility, which helps the test-set write-up.

## 2. Opening and upgrading

`indexedDB.open(name, version)`. Versions are **integers** (fractions get rounded). Schema changes (create/delete stores and indexes) are **only allowed in `onupgradeneeded`**, which runs inside a `versionchange` transaction.

```js
// db.js
const DB_NAME = 'sketch-to-clean', DB_VERSION = 1;
let dbp;
export function openDB({ onBlocked, onVersionChange } = {}) {
  return dbp ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = req.result;
      if (e.oldVersion < 1) {
        db.createObjectStore('scans', { keyPath: 'id' }).createIndex('createdAt', 'createdAt');
        db.createObjectStore('settings');
        const h = db.createObjectStore('history', { keyPath: 'id', autoIncrement: true });
        h.createIndex('at', 'at'); h.createIndex('scanId', 'scanId');
      }
      // if (e.oldVersion < 2) { ...future migrations, never edit the v1 block... }
    };
    req.onblocked = () => onBlocked?.();          // another tab holds an old connection
    req.onerror = () => { dbp = null; reject(req.error); };   // e.g. VersionError
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => { db.close(); onVersionChange?.(); }; // let newer tabs upgrade
      db.onclose = () => { dbp = null; };         // closed unexpectedly (e.g. storage cleared)
      resolve(db);
    };
  });
}
```

- **`VersionError`**: opening with a *lower* version than the one stored. This happens if an old cached build runs after a newer one upgraded the DB. Tell the user to reload.
- **`blocked`**: the upgrade can't run while another tab still has the DB open. Show "Close other Sketch-to-Clean tabs." Every tab must handle `versionchange` by calling `db.close()`, otherwise upgrades hang forever (see doc 05).

## 3. Transactions

- Modes: `readonly`, `readwrite`, `versionchange`. Use the narrowest scope (only the stores you need).
- A transaction **auto-commits** once it has no pending requests and control returns to the event loop. **Don't `await` unrelated work (fetch, the worker, `setTimeout`) in the middle of a transaction**, or the next request throws `TransactionInactiveError`. Prepare Blobs *first*, then open the transaction and do all puts synchronously.
- Events: `complete` (durable), `error`, `abort`. An unhandled request error **aborts and rolls back the whole transaction**.
- Don't rely on writes during page unload. Commit as soon as each scan finishes.

```js
const done = (tx) => new Promise((res, rej) => {
  tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error);
});
export async function saveScan(scan) {             // scan already contains its Blobs
  const db = await openDB();
  const tx = db.transaction(['scans', 'history'], 'readwrite');
  tx.objectStore('scans').put(scan);
  tx.objectStore('history').add({ at: Date.now(), action: 'scan', scanId: scan.id });
  return done(tx);
}
export async function listThumbs(limit = 50) {      // newest first, thumbnails only
  const db = await openDB(), out = [];
  const tx = db.transaction('scans');
  const cur = tx.objectStore('scans').index('createdAt').openCursor(null, 'prev');
  await new Promise((res, rej) => {
    cur.onsuccess = () => { const c = cur.result;
      if (!c || out.length >= limit) return res();
      const { id, title, createdAt, thumb } = c.value; out.push({ id, title, createdAt, thumb }); c.continue(); };
    cur.onerror = () => rej(cur.error);
  });
  return out;
}
export async function deleteEverything() {          // in-app "Reset app data"
  const db = await openDB(); db.close(); dbp = null;
  await new Promise((res, rej) => { const r = indexedDB.deleteDatabase(DB_NAME);
    r.onsuccess = res; r.onerror = () => rej(r.error); r.onblocked = res; });
}
```

To show stored images: `img.src = URL.createObjectURL(blob)`, and call `URL.revokeObjectURL` when the gallery item is removed.

## 4. Storage limits and eviction

| Browser | Per-origin limit (best-effort) | Notes |
|---------|-------------------------------|-------|
| Chrome / Edge | up to **60% of total disk** | Browser total is capped at 80% of disk |
| Firefox | **10% of disk or 10 GiB** (group limit), whichever is smaller | 50% of disk if persistent |
| Safari (macOS 14 / iOS 17+) | about **60%** for browser apps, about 15% for embedded WebViews | **Deletes all script-written data after 7 days without user interaction** when tracking prevention is on |

- Storage is **best-effort** by default. Under pressure the browser evicts whole origins, least recently used first, and **all of an origin's data goes at once**. Ask for persistence after the user's first saved scan: `await navigator.storage.persist()`.
- Show usage: `const { usage, quota } = await navigator.storage.estimate()`. Example text: "Using 84 MB of 2.1 GB".
- A write past the quota throws or aborts with **`QuotaExceededError`**. Catch it, then offer "Delete old scans" or "Export & clear".
- **Private or incognito windows** keep IndexedDB in memory only, so everything vanishes when the window closes. Warn users.
- Budget: original JPEG about 1.5–3 MB, clean PNG about 0.2–1 MB, thumb about 30 KB. So about 3 MB per scan, and 1,000 scans is about 3 GB. Fine on Chrome; add an "export to ZIP/PDF" for backups.

## 5. Agent checklist

- [ ] Migrations use `if (e.oldVersion < N)` blocks. Never edit old blocks.
- [ ] `onblocked`, `onversionchange → db.close()` and `onclose` are all handled, with user-visible messages.
- [ ] No awaits inside an open transaction.
- [ ] `QuotaExceededError` is handled; `persist()` is requested; usage is shown.
- [ ] Settings screen has a "Reset app data" button (calls `deleteEverything()` plus `scanner.restart()`).

## Sources

- MDN IndexedDB API: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- MDN Using IndexedDB: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
- MDN Storage quotas and eviction criteria: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- MDN StorageManager.persist / estimate: https://developer.mozilla.org/en-US/docs/Web/API/StorageManager
