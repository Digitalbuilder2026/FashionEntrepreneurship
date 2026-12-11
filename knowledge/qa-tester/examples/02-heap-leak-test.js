// GOOD: catch a memory leak by reading a heap size after each of 10 identical runs (as we will with cv.HEAPU8).
const http = require('http'); const { chromium } = require('playwright');
const html = `<script>
const mem = new WebAssembly.Memory({ initial: 2, maximum: 512 }); let used = 0;          // toy "Wasm heap"
const alloc = (n) => { const p = used; used += n; const need = Math.ceil(used / 65536) - mem.buffer.byteLength / 65536; if (need > 0) mem.grow(need); return p; };
window.scanLeaky = () => { alloc(200000); };                                            // forgets to free
window.scanClean = () => { const save = used; alloc(200000); used = save; };              // frees (like mat.delete())
window.heapMB = () => mem.buffer.byteLength / 1048576;
</script>`;
async function heapSeries(page, fn) { const out = []; for (let i = 0; i < 10; i++) { await page.evaluate((f) => window[f](), fn); out.push(await page.evaluate(() => heapMB())); } return out; }
const server = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html' }); r.end(html); }).listen(0, async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage(); await page.goto(`http://localhost:${server.address().port}/`);
    const clean = await heapSeries(page, 'scanClean'), leaky = await heapSeries(page, 'scanLeaky');
    const growth = (s) => s[s.length - 1] - s[1];                                         // ignore first-run warm-up
    console.log('clean MB', clean.map((x) => x.toFixed(2)).join(' '), '\nleaky MB', leaky.map((x) => x.toFixed(2)).join(' '));
    if (growth(clean) > 2) throw new Error('clean run grew');
    if (growth(leaky) <= 1) throw new Error('leak not detected');
    console.log(`PASS clean growth ${growth(clean).toFixed(2)} MB (<=2); leak detected (+${growth(leaky).toFixed(2)} MB)`);
  } catch (e) { console.error('FAIL', e.message); process.exitCode = 1; }
  finally { await browser.close(); server.close(); }
});
