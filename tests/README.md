# tests/

- `e2e.js`: browser checks (Playwright Library, Chromium preinstalled). Starts `serve-netlify.js` on a free port.
- Run: `NODE_PATH=$(npm root -g) node tests/e2e.js 2>&1 | tail -n 40` (prints one PASS/FAIL line per check, then `ALL PASS`, exit 0).
- Covers: iPhone 13 load and zero console errors, no outside requests, two sample scans, save/reload/open/delete, 5-scan heap check, reset, desktop 1280 px overflow, and 200s for the other pages.
- `themes.js`: theme audit (6 themes × 3 pages at 390 light and 1280 dark, review and library screens, picker persistence). Run: `NODE_PATH=$(npm root -g) node tests/themes.js 2>&1 | tail -n 40` (ends with `ALL PASS`, exit 0).
- `i18n.js`: static check that every `i18n/*.json` has en.json's keys and `{placeholders}`, then browser checks for 7 locales, the fr→ru switch with persistence, and the how-it-works/resources pages. Run: `NODE_PATH=$(npm root -g) node tests/i18n.js 2>&1 | tail -n 40` (ends with `ALL PASS`, exit 0).
- `serve-netlify.js`: static server that applies the `netlify.toml` headers (CSP included). `node tests/serve-netlify.js [port]`.
- `fixtures/`: sample sketches and the evaluation set used by the pipeline checks (owned by opencv-js-expert).
- Never run `playwright install`; the browser is preinstalled.
