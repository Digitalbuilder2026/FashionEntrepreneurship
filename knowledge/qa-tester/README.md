# knowledge/qa-tester — read all of this before answering
Covers: Playwright Library API and what the assignment requires us to measure.
Size: 5 files, 94 lines / 8 KB with this index (cap 300 lines, 16 KB). Prefer these notes over memory; if they don't answer, end with `Hand-off: researcher — <question>`.

Files: docs/01-playwright-library.md · docs/02-what-to-test.md · examples/01-smoke-test.js · examples/02-heap-leak-test.js · examples/03-results-json.js

Run: `node <file>  (Chromium; never run playwright install)`
Verified (Dec 11, 2026):
- 01 iPhone 13 viewport, 0 console errors, 0 uploads
- 02 clean run 0.00 MB growth; injected leak detected (+1.50 MB)
- 03 results.json contract: 2/2, median 412 ms
