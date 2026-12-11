// Runnable: parse _headers with Netlify's documented rules and verify our required rules before deploying.
// Run: node check-headers.js [path/to/_headers]   Live check after deploy: curl -sI <url>/vendor/opencv/4.12.0/opencv.js
const fs = require('fs'); const path = require('path');
const IGNORED = ['accept-ranges', 'age', 'allow', 'alt-svc', 'connection', 'content-encoding', 'content-length', 'content-range',
  'date', 'location', 'server', 'set-cookie', 'trailer', 'transfer-encoding', 'upgrade'];
function parse(text) {
  const rules = []; let cur = null;
  for (const raw of text.split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    if (!/^\s/.test(raw)) { cur = { path: raw.trim(), headers: {} }; rules.push(cur); continue; }
    const m = raw.trim().match(/^([^:]+):\s*(.*)$/); if (!m || !cur) throw new Error('bad line: ' + raw);
    const k = m[1].toLowerCase(); cur.headers[k] = cur.headers[k] ? cur.headers[k] + ',' + m[2] : m[2];   // repeats concatenate
  }
  return rules;
}
const file = process.argv[2] || path.join(__dirname, '_headers');
const rules = parse(fs.readFileSync(file, 'utf8')); const problems = [];
for (const r of rules) for (const k of Object.keys(r.headers)) if (IGNORED.includes(k)) problems.push(`${r.path}: ${k} is ignored by Netlify`);
for (const r of rules) for (const seg of r.path.split('/')) if (seg.includes(':') && seg.includes('*')) problems.push(`${r.path}: wildcard and placeholder in one segment`);
const get = (p, h) => (rules.find((r) => r.path === p) || { headers: {} }).headers[h] || '';
if (!/immutable/.test(get('/vendor/opencv/*', 'cache-control'))) problems.push('opencv.js is not cached immutable');
if (get('/*.wasm', 'content-type') !== 'application/wasm') problems.push('.wasm not served as application/wasm');
const csp = get('/*', 'content-security-policy');
if (csp && !csp.includes("'wasm-unsafe-eval'")) problems.push("CSP blocks WebAssembly (needs 'wasm-unsafe-eval')");
if (csp && !/connect-src 'self'/.test(csp)) problems.push("CSP should keep connect-src 'self' (no uploads)");
console.log(rules.map((r) => `${r.path} -> ${Object.keys(r.headers).join(', ')}`).join('\n'));
const bad = parse('/*\n  Content-Encoding: gzip\n  cache-control: max-age=0\n  cache-control: no-cache\n');   // self-test
if (bad[0].headers['cache-control'] !== 'max-age=0,no-cache') throw new Error('concat rule broken');
if (problems.length) { console.error('FAIL\n' + problems.join('\n')); process.exit(1); }
console.log('PASS _headers follows Netlify syntax; opencv cached immutable; wasm MIME and CSP ok');
