# knowledge/netlify-release — read all of this before answering
Covers: Netlify _headers rules (incl. ignored headers), caching defaults, netlify.toml.
Size: 5 files, 75 lines / 6 KB with this index (cap 300 lines, 16 KB). Prefer these notes over memory; if they don't answer, end with `Hand-off: researcher — <question>`.

Files: docs/01-custom-headers.md · docs/02-caching-and-deploys.md · examples/_headers · examples/check-headers.js · examples/netlify.toml

Run: `node check-headers.js [path/to/_headers]`
Verified (Dec 11, 2026):
- check-headers.js PASS on examples/_headers (exit 0)
- a deliberately bad file → FAIL with 5 problems (exit 1)
