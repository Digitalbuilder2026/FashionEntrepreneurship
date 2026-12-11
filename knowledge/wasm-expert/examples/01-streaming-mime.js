// GOOD: instantiateStreaming needs application/wasm; wrong MIME -> TypeError; arrayBuffer fallback works.
// Run: node 01-streaming-mime.js   (uses the preinstalled Playwright Chromium)
const http = require('http'); const { chromium } = require('playwright');
const ADD = Buffer.from('0061736d0100000001070160027f7f017f030201000707010361646400000a09010700200020016a0b', 'hex'); // (add a b)
const page = `<script>
async function load(url) {
  try { return { how: 'streaming', i: (await WebAssembly.instantiateStreaming(fetch(url))).instance }; }
  catch (e) {
    if (!(e instanceof TypeError)) throw e;                    // MIME problem -> slower fallback
    const bytes = await (await fetch(url)).arrayBuffer();
    return { how: 'fallback after ' + e.name, i: (await WebAssembly.instantiate(bytes)).instance };
  }
}
window.run = async () => { const a = await load('/good.wasm'), b = await load('/wrong.wasm');
  return [a.how, a.i.exports.add(2, 3), b.how, b.i.exports.add(4, 5)]; };
</script>`;
const server = http.createServer((req, res) => {
  if (req.url === '/good.wasm') { res.writeHead(200, { 'Content-Type': 'application/wasm' }); return res.end(ADD); }
  if (req.url === '/wrong.wasm') { res.writeHead(200, { 'Content-Type': 'application/octet-stream' }); return res.end(ADD); }
  res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(page);
}).listen(0, async () => {
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage(); await p.goto(`http://localhost:${server.address().port}/`);
    const out = await p.evaluate(() => window.run()); console.log(out);
    if (out[0] !== 'streaming' || out[1] !== 5 || !out[2].includes('TypeError') || out[3] !== 9) throw new Error('unexpected');
    console.log('PASS application/wasm streams; wrong MIME throws TypeError; fallback works');
  } finally { await browser.close(); server.close(); }
});
