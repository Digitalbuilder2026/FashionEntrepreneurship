// GOOD: transfer a buffer to a classic worker; a stuck job hits the timeout; terminate() + new worker recovers.
const http = require('http'); const { chromium } = require('playwright');
const worker = `self.onmessage = (e) => {
  if (e.data.type === 'hang') { for (;;) {} }                  // simulates a stuck Wasm loop
  const bytes = new Uint8Array(e.data.buf); self.postMessage({ type: 'result', sum: bytes.reduce((a, b) => a + b, 0) });
};`;
const page = `<script>
function start() { return new Worker('/w.js'); }              // classic worker (importScripts-capable)
function job(w, msg, transfer, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    w.onmessage = (e) => { clearTimeout(t); resolve(e.data); };
    w.onerror = (ev) => { ev.preventDefault(); clearTimeout(t); reject(new Error(ev.message)); };
    w.postMessage(msg, transfer);
  });
}
window.run = async () => {
  const log = []; let w = start();
  const arr = new Uint8Array([1, 2, 3, 4]);
  const r1 = await job(w, { type: 'sum', buf: arr.buffer }, [arr.buffer], 2000);
  log.push('sum=' + r1.sum, 'sender byteLength after transfer=' + arr.byteLength);
  try { await job(w, { type: 'hang' }, [], 500); } catch (e) { log.push('hang -> ' + e.message); w.terminate(); w = start(); }
  const b = new Uint8Array([5, 5]); const r2 = await job(w, { type: 'sum', buf: b.buffer }, [b.buffer], 2000);
  log.push('after restart sum=' + r2.sum); w.terminate(); return log;
};
</script>`;
const server = http.createServer((req, res) => {
  const js = req.url === '/w.js'; res.writeHead(200, { 'Content-Type': js ? 'text/javascript' : 'text/html' }); res.end(js ? worker : page);
}).listen(0, async () => {
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage(); await p.goto(`http://localhost:${server.address().port}/`);
    const log = await p.evaluate(() => window.run()); console.log(log.join(' | '));
    if (log.join() !== 'sum=10,sender byteLength after transfer=0,hang -> timeout,after restart sum=10') throw new Error('unexpected');
    console.log('PASS zero-copy transfer, timeout detected, terminate + restart recovered');
  } finally { await browser.close(); server.close(); }
});
