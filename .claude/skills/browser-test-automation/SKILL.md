---
name: browser-test-automation
description: Playwright tests for the app — fixtures, 20-image set, heap-leak, hang/restart and two-tab upgrade tests.
user-invocable: false
---
- Playwright is preinstalled: use `require('playwright')`; never run `playwright install`. Run with `--trace off` and pipe through `tail -n 40`.
- Serve locally with `npx serve -l 8080 .` (or `python3 -m http.server 8080`).
- Fixtures in tests/fixtures/: 5 clean sketches, 2 known-failure photos, the 20-image evaluation set.
- Required tests: pipeline finds 4 corners; fallback flag set on failure photos; heap ±2 MB over 10 scans; forced hang → restart → next scan works; two tabs → "close other tabs" message; save/list/delete/reset.
- Report only failing test names plus the last 30 lines. Never fix app code yourself.
