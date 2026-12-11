#!/usr/bin/env node
// Tiny static server for the repo root that applies netlify.toml [[headers]] like Netlify does.
// No dependencies. Usage: node tests/serve-netlify.js [port]   (default port 8888)
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');

const REPO = path.resolve(__dirname, '..');
// Behave like Netlify: run [build] command, then serve the [build] publish folder.
const TOML = fs.readFileSync(path.join(REPO, 'netlify.toml'), 'utf8');
const buildVal = (k) => { const m = TOML.match(new RegExp('^\\s*' + k + '\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)"', 'm')); return m ? m[1] : ''; };
const BUILD = buildVal('command'), PUBLISH = buildVal('publish') || '.';
if (BUILD) require('child_process').execSync(BUILD, { cwd: REPO, stdio: 'ignore', shell: '/bin/bash' });
const ROOT = path.resolve(REPO, PUBLISH);
const PORT = parseInt(process.argv[2] || '8888', 10);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

// Minimal reader for the subset used in netlify.toml: [[headers]], for = "...", [headers.values], Name = "value".
function parseHeaderRules(tomlText) {
  const rules = [];
  let cur = null;
  let inValues = false;
  for (const raw of tomlText.split(/\r?\n/)) {
    const line = raw.replace(/^\s+/, '');
    if (!line || line.startsWith('#')) continue;
    if (line === '[[headers]]') {
      cur = { for: null, values: {} };
      rules.push(cur);
      inValues = false;
      continue;
    }
    if (line === '[headers.values]') {
      inValues = true;
      continue;
    }
    if (line.startsWith('[')) { // any other table ends the current headers block
      cur = null;
      inValues = false;
      continue;
    }
    const m = line.match(/^([A-Za-z0-9_.-]+|"[^"]+")\s*=\s*(?:"((?:[^"\\]|\\.)*)"|'([^']*)')\s*(?:#.*)?$/);
    if (!m || !cur) continue;
    const key = m[1].replace(/^"|"$/g, '');
    const val = m[2] !== undefined ? m[2].replace(/\\(.)/g, '$1') : m[3];
    if (!inValues && key === 'for') cur.for = val;
    else if (inValues) cur.values[key] = val;
  }
  return rules.filter((r) => r.for);
}

// Netlify glob: `*` matches any run of characters, everything else is literal.
function globToRegExp(glob) {
  const esc = glob.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp('^' + esc + '$');
}

const rules = parseHeaderRules(TOML)
  .map((r) => ({ re: globToRegExp(r.for), values: r.values }));

// Headers for a URL path: matching rules apply in file order; repeated names are concatenated with ", ".
function headersFor(urlPath) {
  const out = {};
  for (const r of rules) {
    if (!r.re.test(urlPath)) continue;
    for (const [name, value] of Object.entries(r.values)) {
      const key = name.toLowerCase();
      out[key] = out[key] !== undefined ? out[key] + ', ' + value : value;
    }
  }
  return out;
}

function resolveFile(urlPath) {
  let rel;
  try {
    rel = decodeURIComponent(urlPath);
  } catch (e) {
    return null;
  }
  let file = path.join(ROOT, path.normalize(rel));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return null; // path traversal guard
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  return fs.existsSync(file) && fs.statSync(file).isFile() ? file : null;
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = resolveFile(urlPath);
  const headers = headersFor(urlPath);
  if (!file) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
    return res.end(req.method === 'HEAD' ? undefined : 'Not found');
  }
  const stat = fs.statSync(file);
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
    'Content-Length': stat.size,
    ...headers,
  });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Serving ${ROOT} with netlify.toml headers on http://localhost:${PORT}`);
});
