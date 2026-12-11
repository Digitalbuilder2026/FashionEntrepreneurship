# Expert roster — the agent team for Sketch-to-Clean

Who you need to **design, build, test and deploy** a browser-only OpenCV.js + WebAssembly + IndexedDB app on Netlify. The second half of the doc covers how to run them cheaply.

> **Cost model in one sentence.** Only the **orchestrator** is a live session (Sonnet). Every other expert is a *subagent file* that costs nothing until it is called, and **no task calls more than 2–3 of them**. That is the "one main Sonnet session with two or three small helpers" pattern from [06-token-cost-workflow.md](06-token-cost-workflow.md), applied to this project.

---

## 1. The roster (11 roles)

| # | Agent (file name) | Persona | One-line job | Model | Owns (files) |
|---|-------------------|---------|--------------|-------|--------------|
| 1 | **orchestrator** *(required)* | — | Runs the team: turns each goal into a short brief with a "done when…", calls the right 2–3 helpers, integrates their work, owns git. | **Sonnet** (the main session) + **Opus advisor** at checkpoints | `index.html`, `js/app.js`, git |
| 2 | **meta-agent** *(required)* | — | Designs and maintains the other agents (agent files, CLAUDE.md, settings, hooks) and audits token usage after each phase. | Sonnet, low effort, rarely called | `.claude/agents/*`, `CLAUDE.md`, `.claude/settings.json` |
| 3 | **opencv-js-expert** *(required)* | — | Builds and tunes the vision pipeline: gray → blur → Canny → contours → 4-corner page → warp → adaptive threshold, plus the fallback. | Sonnet | `js/pipeline.js`, test fixtures |
| 4 | **wasm-expert** *(required)* | — | Makes OpenCV.js load reliably and run fast and leak-free: worker, message protocol, `cv` readiness, Mat/heap discipline, restart on hang. | Sonnet | `scanner.worker.js`, `js/scanner-client.js` |
| 5 | **indexeddb-expert** *(required)* | — | Designs and codes local storage: schema, migrations, transactions, quotas, persistence, export and reset. | Sonnet | `js/db.js` |
| 6 | **ui-designer-apple-liquid-glass** *(required)* | **Sable** | Gives the app a calm, Apple-style look: Liquid Glass-style navigation over a clean content canvas, typography, color, motion, design tokens. | Sonnet | `css/*`, `design/tokens.css` |
| 7 | **ux-designer-apple-hig** *(required)* | **Wren** | Shapes the flows with Apple's HIG: capture → review → save, every empty, error and loading state, accessibility, and all wording incl. the Help page. | Sonnet, low effort | `docs/ux-flows.md`, `help.html` copy |
| 8 | **qa-tester** | — | Proves it works: Playwright tests, the 20-image test set, memory-leak and hang tests; reports only failures. | **Haiku** | `tests/*` |
| 9 | **netlify-release** | — | Ships the static site: `netlify.toml`, `_headers` (cache, MIME, CSP), deploy, and live-URL checks. | **Haiku** | `netlify.toml`, `_headers` |
| 10 | **docs-evaluation-writer** | — | Writes what gets graded: the "How it works" page (20-image results, 2 failure cases), the README, and drafts of the 2-page paper and 10-slide pitch. | Sonnet, low effort | `how-it-works.html`, `README.md`, `deliverables/*` |
| 11 | **researcher** | — | Cheap lookup: answers "how does X work?" from `docs/` first, the web second, in ≤20 lines with one source. | **Haiku** | — (read-only) |

**Plus a setting, not an agent:** `advisorModel: "opus"`. The orchestrator consults Opus only (a) before locking a plan, (b) after the same error twice, and (c) before declaring a phase done.

### Boundaries between overlapping experts

- **opencv-js-expert vs wasm-expert:** opencv decides *what* the pixels go through (the algorithms and parameters). wasm decides *how* it runs: loading, worker, memory, timeouts. Both must follow "delete every Mat".
- **Sable vs Wren:** Wren decides *what* is on each screen and what it says. Sable decides *how it looks and moves*. Wren reviews Sable's work for accessibility, and Sable reviews Wren's flows for visual feasibility.
- **qa-tester vs everyone:** qa never fixes code. It reports a failing test name plus the last 30 lines of output, and the owner fixes it.

### Roles deliberately left out (a static, browser-only app doesn't need them)

Backend/API engineer, database administrator (no server DB), DevOps/Kubernetes, auth/identity, payments, cloud-security, data engineer, ML-training engineer (classical CV, no model training), native iOS/Android developers, SEO/marketing. Privacy is handled by design: photos never leave the device, and `connect-src 'self'` in the CSP enforces it.

---

## 2. Skills, and which agents share them

> Built as files: 11 agents in `.claude/agents/`, 22 skills in `.claude/skills/` (S1–S21 below plus `team-protocol`, the hand-off and reply rules preloaded into every expert). Team guide: `CLAUDE.md`.

Abbreviations: **ORC** orchestrator · **META** meta-agent · **CV** opencv-js-expert · **WASM** wasm-expert · **IDB** indexeddb-expert · **SABLE** UI designer · **WREN** UX designer · **QA** qa-tester · **REL** netlify-release · **DOC** docs-evaluation-writer · **RES** researcher

### 2.1 Skill definitions

| # | Skill | What it means on this project | Shared by |
|---|-------|-------------------------------|-----------|
| S1 | **Classical CV pipeline design** | Choosing and tuning blur, Canny, contours, `approxPolyDP`, homography and adaptive threshold for pencil-on-paper sketches; knowing the failure modes | CV, QA, DOC |
| S2 | **OpenCV.js API & Mat lifecycle** | Exact signatures, `matFromImageData`, `try/finally` deletes, `contours.get(i)` ownership, no `imread`/`imshow` in workers | CV, WASM |
| S3 | **Emscripten / WebAssembly runtime** | `cv` readiness and the 4.12 thenable fix, 128 MB heap growth, `HEAPU8` leak probe, `wasm-unsafe-eval`, `application/wasm` | WASM, REL |
| S4 | **Web Workers & messaging** | Classic worker + `importScripts`, transferables (ImageBitmap), OffscreenCanvas `convertToBlob`, job ids, timeouts, `terminate()`/restart | WASM, CV, ORC |
| S5 | **IndexedDB engineering** | Schema, `onupgradeneeded` migrations, `blocked`/`versionchange`, transaction auto-commit, Blob storage, cursors | IDB, ORC, QA |
| S6 | **Storage quotas & persistence** | `estimate()`, `persist()`, `QuotaExceededError`, Safari's 7-day eviction, private-mode behaviour | IDB, WREN |
| S7 | **Vanilla JS, no build step** | ES modules, no framework, no bundler; small readable files a student can explain | ORC, CV, WASM, IDB, SABLE |
| S8 | **Camera & image input** | `getUserMedia` (HTTPS only), `<input capture="environment">`, `createImageBitmap` with EXIF orientation, downscaling big phone photos | ORC, WREN, QA |
| S9 | **Liquid Glass-style visual design for the web** | Translucent *navigation layer only* (`backdrop-filter: blur() saturate()`, specular edge, depth) floating over a clean content layer; system font stack; tokens for color, radius, motion | SABLE |
| S10 | **Apple HIG interaction design** | Clarity, deference to content, direct manipulation (drag corner handles), sheets and toolbars, feedback on every action, progressive disclosure of settings | WREN, SABLE |
| S11 | **Accessibility** | WCAG 2.2 AA contrast (also on glass), keyboard and screen-reader paths, `prefers-reduced-motion`, `prefers-contrast`, reduced-transparency fallback, 44 px touch targets | WREN, SABLE, QA |
| S12 | **UX writing** | Short, friendly messages for loading, "couldn't find the page edges", storage full, "close other tabs", and the Help/recovery page | WREN, DOC |
| S13 | **Browser test automation** | Playwright (`--trace off`), fixture images, heap-stability test over 10 scans, hang/restart test, two-tab upgrade test | QA, CV, WASM |
| S14 | **Chrome DevTools debugging & recovery** | Application → IndexedDB, Clear site data, Network (size, `Content-Type`), Console errors, quota simulation | QA, WASM, IDB, WREN |
| S15 | **Static hosting on Netlify** | Publish dir, `_headers`, atomic deploys, the 10 MB file guidance, version-pinned immutable caching | REL, WASM |
| S16 | **Performance budgets** | First-load ≤45 s on Fast 4G, scan ≤3 s on a mid-range phone, stable heap, cheap `backdrop-filter` (blur kept off the live canvas) | WASM, QA, REL, SABLE |
| S17 | **Privacy by design** | No uploads, no analytics, CSP `connect-src 'self'`, a plain-language privacy note | ORC, REL, WREN |
| S18 | **Technical writing & evaluation** | 20-image results table, two honest failure cases, README, 2-page paper (six headings), 10 slides / 7 min | DOC, ORC |
| S19 | **Research with citations** | Answer from `docs/` first, cite one primary source, ≤20 lines | RES, *(all experts read `docs/`)* |
| S20 | **Planning & delegation** | Plan mode, briefs with "done when…", file ownership, merging, git hygiene | ORC, META |
| S21 | **Agent design & token economy** | Agent files with one-line descriptions, CLAUDE.md ≤60 lines, model per role, hooks that trim output, `/usage` audits | META, ORC |

### 2.2 Skill matrix

| Skill | ORC | META | CV | WASM | IDB | SABLE | WREN | QA | REL | DOC | RES |
|-------|:---:|:----:|:--:|:----:|:---:|:-----:|:----:|:--:|:---:|:---:|:---:|
| S1 CV pipeline design | | | ● | | | | | ● | | ● | |
| S2 OpenCV.js API & Mats | | | ● | ● | | | | | | | |
| S3 Emscripten / Wasm | | | | ● | | | | | ● | | |
| S4 Workers & messaging | ● | | ● | ● | | | | | | | |
| S5 IndexedDB | ● | | | | ● | | | ● | | | |
| S6 Quotas & persistence | | | | | ● | | ● | | | | |
| S7 Vanilla JS, no build | ● | | ● | ● | ● | ● | | | | | |
| S8 Camera & image input | ● | | | | | | ● | ● | | | |
| S9 Liquid Glass visuals | | | | | | ● | | | | | |
| S10 Apple HIG interaction | | | | | | ● | ● | | | | |
| S11 Accessibility | | | | | | ● | ● | ● | | | |
| S12 UX writing | | | | | | | ● | | | ● | |
| S13 Test automation | | | ● | ● | | | | ● | | | |
| S14 DevTools & recovery | | | | ● | ● | | ● | ● | | | |
| S15 Netlify hosting | | | | ● | | | | | ● | | |
| S16 Performance budgets | | | | ● | | ● | | ● | ● | | |
| S17 Privacy by design | ● | | | | | | ● | | ● | | |
| S18 Writing & evaluation | ● | | | | | | | | | ● | |
| S19 Research w/ citations | | | | | | | | | | | ● |
| S20 Planning & delegation | ● | ● | | | | | | | | | |
| S21 Agent design & tokens | ● | ● | | | | | | | | | |

**Most-shared skills** (worth one shared skill file instead of repeating the text in every agent): S7 vanilla JS (5 agents), S14 DevTools (4), S16 performance (4), and the three Mat/worker skills S2/S4/S13. Each of these points to a section of `docs/01–05`.

### 2.3 Persona notes for the two designers

**Sable — `ui-designer-apple-liquid-glass`**
- Follows Apple's HIG on materials: Liquid Glass is "a distinct functional layer for controls and navigation… that floats above the content layer". **"Don't use Liquid Glass in the content layer."** So the toolbar, tab bar and sheets are glass; **the sketch canvas and gallery are not**.
- Use glass sparingly ("overusing this material… can provide a subpar user experience"), and add a dimming layer behind glass when contrast is low.
- Web translation: `backdrop-filter: blur(20px) saturate(180%)` (with `-webkit-` prefix) on a semi-transparent fill, a 1 px light inner border for the specular edge, soft shadow, rounded capsules. Provide a solid fallback for reduced transparency, high contrast, and browsers without `backdrop-filter`.
- Fonts: `font-family: -apple-system, BlinkMacSystemFont, system-ui, sans-serif` (shows San Francisco on Apple devices). **Don't ship SF Pro or SF Symbols files, or Apple logos.** Their licences restrict them to Apple platforms. Use an open icon set.

**Wren — `ux-designer-apple-hig`**
- Three screens: **Capture** (camera or upload) → **Review** (before/after slider, draggable corner handles, line-strength slider) → **Gallery** (thumbnails, export, delete). Plus Settings and Help.
- Every state is designed: first load ("Loading vision engine… first visit only"), scanning progress, fallback notice, storage almost full, "close other tabs", offline/private-mode warning, empty gallery.
- Owns the Help page text, adapted from [05-hangs-and-devtools-recovery.md](05-hangs-and-devtools-recovery.md), and reviews every message for plain language.

---

## 3. Running this team cheaply

### 3.1 The shape

```
                    Opus advisor (plan lock · same error twice · before "done")
                                   │
  You ──▶ ORCHESTRATOR = your one main Sonnet session (plan mode for big changes)
                                   │  calls at most 2–3 helpers per task
         ┌───────────┬─────────────┼──────────────┬──────────────┐
         CV / WASM / IDB (Sonnet)  SABLE / WREN    QA · REL · RES (Haiku)   DOC / META
```

**Ten rules for this project**

1. **One live session.** The orchestrator is your Claude Code session on Sonnet. **No agent teams.** They cost about 7× more, and this app is small enough not to need them.
2. **Two or three helpers per task, max.** Each task in §3.2 names them. A subagent only costs tokens while it runs.
3. **`/clear` after every task.** The next task starts fresh. `docs/`, CLAUDE.md and git hold the memory, not the chat.
4. **Plan mode before big changes** (marked ✅ below). Approve the plan, *then* code.
5. **Every brief ends with "Done when…"**, a check anyone can run. Copy it from §3.2.
6. **Briefs ≤10 lines; replies ≤20 lines.** Each agent file says: "Reply with what changed, file list, and test result. No preamble." Long logs go through a `tail -n 100` hook.
7. **One-line agent descriptions.** Every agent's `description` is in context on every turn, so keep each to ~25 words. The detail lives in the body, which loads only when called.
8. **Read `docs/` before the web.** The researcher (Haiku) does any lookup that's still needed. Experts never re-research what `docs/01–05` already answer.
9. **Haiku for volume:** running tests, deploy checks, lookups. **Sonnet for code. Opus only as advisor.** Lower `/effort` for routine tasks.
10. **Check `/usage` at the end of each task.** If a task cost more than expected, the meta-agent trims the culprit (a long agent file, noisy output, too many files read).

### 3.2 Task board (each row = one session, then `/clear`)

| Task | Helpers (≤3) | Plan mode | Done when… |
|------|--------------|:---------:|------------|
| **T0 Team setup** ✔ done | META | ✅ | The 11 agent files exist, each ≤40 lines with a one-line description; `CLAUDE.md` ≤60 lines; `.claude/settings.json` has `"model": "sonnet"` and `"advisorModel": "opus"`; `/agents` lists all of them. **T0b ✔ done:** every agent has knowledge/<agent>/ (docs with source links + examples that pass) and a "Before you answer" section; `bash knowledge/meta-agent/examples/audit.sh .` prints PASS. |
| **T1 UX flows & look** ✔ done (with T2–T8 in one build: see git log) | WREN → SABLE | ✅ | `docs/ux-flows.md` covers 3 screens + every state in §2.3; `design/tokens.css` exists; one static mock page renders with glass only on the toolbar. |
| **T2 Skeleton + first deploy** | REL | — | The live Netlify URL serves the skeleton over HTTPS; `curl -sI` on `vendor/opencv/4.12.0/opencv.js` shows `Cache-Control: … immutable`; the deploy log shows the file uploaded. |
| **T3 Worker & loading** | WASM, QA | ✅ | `ready` arrives in under 45 s on a throttled "Fast 4G" run; a forced hang triggers restart and the next scan works; `grep -n "cv\." js/app.js` finds nothing. |
| **T4 Vision pipeline** | CV, QA | ✅ | 5 fixture sketches give 4 corners and a clean PNG; 2 failure fixtures set `usedFallback: true`; the heap stays within ±2 MB over 10 scans. |
| **T5 Storage** | IDB, QA | — | Save, list, delete and reset tests pass; the two-tab upgrade test shows the "close other tabs" message, not a hang; a simulated quota error shows Wren's message. |
| **T6 Build the UI** | SABLE, WREN (review) | — | Lighthouse accessibility ≥95; usable at 375 px wide and with a keyboard; reduced-motion and no-`backdrop-filter` fallbacks verified. |
| **T7 Help & recovery** | WREN, IDB | — | `help.html` has the DevTools steps from doc 05; the in-app "Reset app data" button clears the DB and restarts the worker. |
| **T8 Evaluation** | QA, DOC | — | 20-image results table (found corners? time, notes) plus 2 failure cases with images are on `how-it-works.html`. |
| **T9 Release** | REL, QA | — | The live URL passes the smoke test on Chrome and Safari (iOS); the README links the live URL and "How it works"; no console errors. |
| **T10 Final review & deliverables** | DOC (+ Opus advisor) | ✅ | Advisor sign-off notes are addressed; the 2-page paper draft (six headings) and the 10-slide outline are in `deliverables/`. |

**Unattended runs** (e.g. T8 overnight): `claude -p "<brief>" --max-turns 40 --max-budget-usd 3`. Spend can overshoot by one response.

### 3.3 Brief template (paste into the orchestrator)

```text
Task T4 — Vision pipeline. Use opencv-js-expert, then qa-tester.
Read: docs/01-opencv-functions-and-loading.md §1–3, docs/02 §2 (Mat rules).
Owns: js/pipeline.js, tests/fixtures/*. Do not touch other files.
Constraints: no cv.* on main thread; delete every Mat in finally before any await.
Done when: 5 fixtures → 4 corners + clean PNG; 2 failure fixtures → usedFallback:true;
heap within ±2 MB over 10 scans. Reply ≤20 lines: what changed, files, test output tail.
```

## Sources

- Apple HIG, Materials (Liquid Glass): https://developer.apple.com/design/human-interface-guidelines/materials
- Apple, Liquid Glass overview: https://developer.apple.com/documentation/technologyoverviews/liquid-glass · WWDC25 "Meet Liquid Glass": https://developer.apple.com/videos/play/wwdc2025/219/
- Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines
- Claude Code subagents: https://code.claude.com/docs/en/sub-agents · costs: https://code.claude.com/docs/en/costs · advisor: https://code.claude.com/docs/en/advisor · agent teams: https://code.claude.com/docs/en/agent-teams
- Project docs: [README](README.md), [01](01-opencv-functions-and-loading.md)–[06](06-token-cost-workflow.md)
