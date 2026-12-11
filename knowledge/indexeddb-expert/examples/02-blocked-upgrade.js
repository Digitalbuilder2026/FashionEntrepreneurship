// GOOD: tab A ignores versionchange -> tab B's upgrade is BLOCKED; with onversionchange -> close(), the upgrade goes through.
const serve = require('./_serve');
serve(`<script>
window.openDb = (v, closeOnChange) => new Promise((res, rej) => {
  const r = indexedDB.open('demo', v); const events = [];
  r.onupgradeneeded = () => events.push('upgrade');
  r.onblocked = () => events.push('blocked');
  r.onsuccess = () => { window.db = r.result;
    if (closeOnChange) r.result.onversionchange = () => { r.result.close(); };   // the good pattern
    events.push('success v' + r.result.version); res(events); };
  r.onerror = () => rej(r.error);
});
window.tryOpen = (v, ms) => Promise.race([openDb(v, true), new Promise((r) => setTimeout(() => r(['still waiting']), ms))]);
</script>`, async (browser, url) => {
  const ctx = await browser.newContext();
  const a = await ctx.newPage(); await a.goto(url); await a.evaluate(() => openDb(1, false));      // BAD tab: never closes
  const b = await ctx.newPage(); await b.goto(url);
  const bad = await b.evaluate(() => { window.events = []; const p = openDb(2, true); window.pending = p; return new Promise((r) => setTimeout(() => r('waiting'), 700)); });
  console.log('A ignores versionchange -> B:', bad);
  await a.evaluate(() => db.close());                                                          // user closes the old tab
  const after = await b.evaluate(() => window.pending); console.log('after A closes -> B events:', after);
  const c = await ctx.newPage(); await c.goto(url);                                            // B now has onversionchange=close
  const good = await c.evaluate(() => tryOpen(3, 2000)); console.log('B closes itself -> C events:', good);
  if (!after.includes('blocked') || !after.includes('success v2') || !good.includes('success v3') || good.includes('blocked')) throw new Error('unexpected');
  console.log('PASS blocked fires while an old connection stays open; onversionchange->close() unblocks');
});
