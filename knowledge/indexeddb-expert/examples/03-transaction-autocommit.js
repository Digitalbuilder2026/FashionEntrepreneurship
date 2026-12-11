// BAD vs GOOD: awaiting unrelated work inside a transaction -> TransactionInactiveError. Prepare first, then write.
const serve = require('./_serve');
serve(`<script>
const openDb = () => new Promise((res) => { const r = indexedDB.open('tx-demo', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('scans', { keyPath: 'id' }); r.onsuccess = () => res(r.result); });
const encode = () => new Promise((r) => setTimeout(() => r(new Blob(['png'], { type: 'image/png' })), 50)); // like convertToBlob
window.run = async () => { const db = await openDb(); const out = [];
  try { const tx = db.transaction('scans', 'readwrite'); const s = tx.objectStore('scans');
        s.put({ id: 1 }); const blob = await encode(); s.put({ id: 2, blob }); out.push('bad: no error?'); }
  catch (e) { out.push('bad: ' + e.name); }
  const blob = await encode();                                   // GOOD: async work first
  const tx = db.transaction('scans', 'readwrite'); tx.objectStore('scans').put({ id: 3, blob });
  await new Promise((r, j) => { tx.oncomplete = r; tx.onerror = () => j(tx.error); }); out.push('good: committed');
  const n = await new Promise((r) => { const q = db.transaction('scans').objectStore('scans').count(); q.onsuccess = () => r(q.result); });
  out.push('records=' + n); return out; };
</script>`, async (browser, url) => {
  const p = await browser.newPage(); await p.goto(url);
  const out = await p.evaluate(() => window.run()); console.log(out.join(' | '));
  if (out.join() !== 'bad: TransactionInactiveError,good: committed,records=2') throw new Error('unexpected');
  console.log('PASS await inside a transaction breaks it; prepare-then-write works');
});
