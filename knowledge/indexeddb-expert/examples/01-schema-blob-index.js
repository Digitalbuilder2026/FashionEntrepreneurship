// GOOD: v1 schema, save a scan with Blobs in one readwrite transaction, read newest-first via index; v2 migration keeps data.
const serve = require('./_serve');
serve(`<script>
function open(version, upgrade) {
  return new Promise((res, rej) => { const r = indexedDB.open('sketch-to-clean', version);
    r.onupgradeneeded = (e) => upgrade(r.result, e.oldVersion, r.transaction);
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); res(r.result); };
    r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked')); });
}
const done = (tx) => new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); });
// Release 1 of the app ships upgradeV1. Release 2 ships upgradeV2 = the SAME v1 block + a new v2 block.
function upgradeV1(db, old) {
  if (old < 1) { db.createObjectStore('scans', { keyPath: 'id' }).createIndex('createdAt', 'createdAt');
                 db.createObjectStore('settings'); }
}
function upgradeV2(db, old, tx) {
  upgradeV1(db, old);                                                      // never edit old blocks
  if (old < 2) tx.objectStore('scans').createIndex('title', 'title');      // v2 adds an index only
}
window.run = async () => {
  let db = await open(1, upgradeV1);
  const png = new Blob([new Uint8Array(2048)], { type: 'image/png' });     // prepare Blobs BEFORE the transaction
  const tx = db.transaction('scans', 'readwrite');
  tx.objectStore('scans').put({ id: 'a', createdAt: 1, title: 'Dress', result: png });
  tx.objectStore('scans').put({ id: 'b', createdAt: 2, title: 'Coat', result: png });
  await done(tx); db.close();
  db = await open(2, upgradeV2);                                           // migration (release 2)
  const out = [];
  await new Promise((res) => { const c = db.transaction('scans').objectStore('scans').index('createdAt').openCursor(null, 'prev');
    c.onsuccess = () => { const cur = c.result; if (!cur) return res(); out.push(cur.value.title + ':' + cur.value.result.size + ':' + cur.value.result.type); cur.continue(); }; });
  const r = { version: db.version, newestFirst: out, indexes: [...db.transaction('scans').objectStore('scans').indexNames] };
  db.close(); return r;
};
</script>`, async (browser, url) => {
  const p = await browser.newPage(); await p.goto(url);
  const r = await p.evaluate(() => window.run()); console.log(JSON.stringify(r));
  if (r.version !== 2 || r.newestFirst.join() !== 'Coat:2048:image/png,Dress:2048:image/png' || !r.indexes.includes('title')) throw new Error('unexpected');
  console.log('PASS Blobs stored and read back; index cursor newest-first; v2 migration kept data');
});
