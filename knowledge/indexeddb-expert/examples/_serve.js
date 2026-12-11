// Tiny helper: serve one HTML page on localhost (IndexedDB needs a real origin) and run fn(browser, url).
const http = require('http'); const { chromium } = require('playwright');
module.exports = (html, fn) => {
  const server = http.createServer((q, r) => { r.writeHead(200, { 'Content-Type': 'text/html' }); r.end(html); });
  server.listen(0, async () => {
    const browser = await chromium.launch();
    try { await fn(browser, `http://localhost:${server.address().port}/`); }
    catch (e) { console.error('FAIL', e.message); process.exitCode = 1; }
    finally { await browser.close(); server.close(); }
  });
};
