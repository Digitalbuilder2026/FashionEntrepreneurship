# knowledge/netlify-release — read all of this before answering
Covers: Netlify headers rules (incl. ignored headers), caching defaults, netlify.toml.
Size: 4 files, ~84 lines / 6 KB with this index (cap 300 lines, 16 KB). Prefer these notes over memory; if they don't answer, end with `Hand-off: researcher — <question>`.
**Project rule:** headers live ONLY in netlify.toml `[[headers]]` (no `_headers` file). The CSP needs `'unsafe-eval'` as well as `'wasm-unsafe-eval'`: opencv.js embind builds functions with `new Function` (verified in vendor/opencv/4.12.0/opencv.js). Without it the app works locally and breaks on Netlify.

Files: docs/01-custom-headers.md · docs/02-caching-and-deploys.md · examples/check-netlify-toml.js · examples/netlify.toml

Run: `node check-netlify-toml.js [path/to/netlify.toml]`   ·   local server with the real headers: `node tests/serve-netlify.js 8888`
Verified (Dec 11, 2026):
- check-netlify-toml.js PASS on examples/netlify.toml and on the repo's netlify.toml (exit 0)
- same file without 'unsafe-eval' → FAIL naming the embind problem (exit 1)
- full app e2e under these headers: tests/e2e.js ALL PASS, 0 console errors
