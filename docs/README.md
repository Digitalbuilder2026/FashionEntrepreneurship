# docs — Sketch-to-Clean (Computer Vision Final) knowledge base

Context for the agent team that will build **Sketch-to-Clean**: a browser app that turns a phone photo of a fashion sketch into clean, flattened black-on-white line art. It is tool idea #3 in [15-tool-ideas.md](15-tool-ideas.md).

**Hard constraints (from the assignment):** runs 100% in the browser (OpenCV.js = OpenCV compiled to WebAssembly) · photos never leave the device · data saved in IndexedDB · deployed on **Netlify as a static site** · at least 3 CV techniques from at least 2 groups · a "How it works" page with a 20-image test set and 2 failure cases · public GitHub README.

## Architecture at a glance

```
Browser tab (Netlify static site, HTTPS)
├── Main thread: UI, camera/file input, gallery, settings, IndexedDB (db.js)
│       └─ never calls cv.*
└── Web Worker (scanner.worker.js): importScripts(vendor/opencv/4.12.0/opencv.js)
        gray → blur → Canny → contours → 4-corner page → perspective warp → adaptive threshold
        returns Blobs (original JPEG, clean PNG, thumbnail) → main thread saves to IndexedDB
```

## Read in this order

| File | Topic | Read it when you… |
|------|-------|-------------------|
| [01-opencv-functions-and-loading.md](01-opencv-functions-and-loading.md) | Pipeline, exact OpenCV.js signatures, loading and readiness (incl. the 4.12 "thenable" hang fix) | write `pipeline.js` or the worker's start-up |
| [02-wasm-performance-memory-workers.md](02-wasm-performance-memory-workers.md) | Why Wasm is fast, why every `cv.Mat` must be `.delete()`d, Web Worker architecture and message protocol | touch the worker, client wrapper, or anything allocating Mats |
| [03-indexeddb-storage.md](03-indexeddb-storage.md) | Schema (`scans`, `settings`, `history`), versions/upgrades, transactions, quotas | write `db.js`, gallery, settings, export |
| [04-netlify-deployment.md](04-netlify-deployment.md) | Static deploy, the ~10.9 MB opencv.js vs Netlify's 10 MB guidance, `_headers` caching & MIME, CSP | set up hosting or debug loading in production |
| [05-hangs-and-devtools-recovery.md](05-hangs-and-devtools-recovery.md) | Ten causes of hangs + safeguards; user steps in Chrome DevTools (IndexedDB, Clear site data) | build error handling or the Help page |
| [06-token-cost-workflow.md](06-token-cost-workflow.md) | How to run the agent team cheaply (review of the setup guide + recommended workflow) | before starting any agent session |
| [expert-roster.md](expert-roster.md) | The 11-agent team, skill matrix, and the cost-aware task board (T0–T10) | before creating or briefing any agent |
| [../CLAUDE.md](../CLAUDE.md) · `.claude/agents/` · `.claude/skills/` | The built team: 11 subagents, 22 skills, cost-capped settings | running the team |
| `../knowledge/<agent>/` | Each agent's own brain: sourced notes from the official docs + worked examples that were run and pass (≤300 lines per agent, README index in each) | briefing an expert, or checking what good looks like |
| [15-tool-ideas.md](15-tool-ideas.md) | The 15 course tool ideas and ModaGPT positioning | need product context |

## Three rules every agent must follow

1. **The main thread never calls `cv.*`.** All OpenCV work happens in the worker.
2. **Delete every `cv.Mat` / `MatVector` / `contours.get(i)` in a `finally`, before any `await`.**
3. **No `await` of unrelated work inside an IndexedDB transaction.** Prepare Blobs first, then write.

Read these docs before researching anything on the web. Most answers are already here, with sources.

## Primary sources

- OpenCV.js 4.13 tutorials: https://docs.opencv.org/4.13.0/d5/d10/tutorial_js_root.html
- WebAssembly: https://webassembly.org/ · MDN: https://developer.mozilla.org/en-US/docs/WebAssembly
- MDN IndexedDB: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- Chrome DevTools IndexedDB: https://developer.chrome.com/docs/devtools/storage/indexeddb
- Netlify headers: https://docs.netlify.com/manage/routing/headers/
- Course reference app: https://cvfinal-doc-scanner.netlify.app/ (source https://github.com/fenago/CVFinal)
