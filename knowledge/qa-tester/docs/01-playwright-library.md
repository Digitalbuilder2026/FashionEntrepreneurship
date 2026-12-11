# Playwright Library (how we run browser tests)
Source: https://playwright.dev/docs/library

- Playwright Library = APIs to launch and drive browsers; Playwright Test (`@playwright/test`) adds a test runner. Docs recommend Test for most E2E work; we use the **Library** because Chromium + `playwright` are preinstalled here and we need no config.
- Library pattern: `const { chromium } = require('playwright')` → `browser = await chromium.launch()` → `context = await browser.newContext()` → `page = await context.newPage()` → act/assert → **explicitly** `context.close()` and `browser.close()`.
- Library has **no web-first assertions** (no auto-retry `expect`); use `node:assert` and wait for conditions yourself (`page.waitForFunction`, `page.waitForSelector`).
- Library timeouts: "Defaults to 30s for most operations."
- Run as a plain script: `node my-test.js`. Headless by default; `headless: false` / `slowMo` for debugging.
- Device emulation: `browser.newContext(devices['iPhone 11'])`. Network stubbing: `context.route('**.jpg', r => r.abort())`.
- Media emulation (used for accessibility checks): `page.emulateMedia({ reducedMotion: 'reduce', contrast: 'more' })` — verified in knowledge/ui-designer-apple-liquid-glass/examples/01.

## Rules here
Never run `playwright install` (browser already installed). Pass `--trace off` to any `playwright test` run. Pipe output through `tail -n 40`. Close the browser in `finally`.
