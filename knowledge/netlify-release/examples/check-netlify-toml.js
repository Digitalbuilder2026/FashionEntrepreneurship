// Runnable: read [[headers]] from netlify.toml (our single source of headers) and verify the rules Sketch-to-Clean needs.
// Run: node check-netlify-toml.js [path/to/netlify.toml]   Live check after deploy: curl -sI <url>/vendor/opencv/4.12.0/opencv.js
const fs = require('fs'); const path = require('path');
const file = process.argv[2] || path.join(__dirname, 'netlify.toml');
const rules = []; let cur = null;
for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
  const line = raw.replace(/#.*$/, '').trim();
  if (line === '[[headers]]') rules.push(cur = { for: '', values: {} });
  else if (cur && /^for\s*=/.test(line)) cur.for = line.split('=')[1].trim().replace(/"/g, '');
  else if (cur && /^[A-Za-z-]+\s*=/.test(line)) { const i = line.indexOf('='); cur.values[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim().replace(/^"|"$/g, ''); }
}
const get = (p, h) => rules.find((r) => r.for === p)?.values[h] || '';
const problems = [], csp = get('/*', 'content-security-policy');
if (!/immutable/.test(get('/vendor/opencv/*', 'cache-control'))) problems.push('opencv.js is not cached immutable');
if (get('/*.wasm', 'content-type') !== 'application/wasm') problems.push('.wasm not served as application/wasm');
if (!csp.includes("'wasm-unsafe-eval'")) problems.push("CSP blocks WebAssembly (needs 'wasm-unsafe-eval')");
if (!csp.includes("'unsafe-eval'")) problems.push("CSP blocks opencv.js embind, which uses new Function (needs 'unsafe-eval')");
if (!/connect-src 'self'/.test(csp)) problems.push("CSP should keep connect-src 'self' (no uploads)");
if (!/img-src 'self' blob:/.test(csp)) problems.push('CSP must allow blob: images (previews, thumbnails)');
if (fs.existsSync(path.join(path.dirname(file), '_headers'))) problems.push('_headers exists next to netlify.toml: keep one source of headers');
console.log(rules.map((r) => `${r.for} -> ${Object.keys(r.values).join(', ')}`).join('\n'));
if (problems.length) { console.log('FAIL\n' + problems.join('\n')); process.exit(1); }
console.log('PASS netlify.toml headers: opencv immutable; wasm MIME; CSP allows wasm + embind, blocks uploads');
