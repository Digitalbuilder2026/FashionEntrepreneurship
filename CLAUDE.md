# Sketch-to-Clean — team guide

Browser-only app that turns a photo of a fashion sketch into clean line art. OpenCV.js runs in a Web Worker, scans are saved in IndexedDB, and the site is static on Netlify. Photos never leave the device.
Knowledge base: docs/README.md. Team, skills and task board: docs/expert-roster.md.

## The team
The session runs as the **orchestrator** (set in .claude/settings.json). It plans, briefs the experts, integrates their work and owns git. The experts are subagents in .claude/agents/:

| Agent | Model | Owns |
|---|---|---|
| meta-agent | Sonnet | .claude/, CLAUDE.md |
| opencv-js-expert | Sonnet | js/pipeline.js, tests/fixtures/ |
| wasm-expert | Sonnet | scanner.worker.js, js/scanner-client.js |
| indexeddb-expert | Sonnet | js/db.js |
| ui-designer-apple-liquid-glass (Sable) | Sonnet | css/, design/tokens.css |
| ux-designer-apple-hig (Wren) | Sonnet | docs/ux-flows.md, help.html text |
| qa-tester | Haiku | tests/ |
| netlify-release | Haiku | netlify.toml, _headers |
| docs-evaluation-writer | Sonnet | how-it-works.html, README.md, deliverables/ |
| researcher | Haiku | read-only lookups |

Each agent has two kinds of knowledge:
- **Skills** (.claude/skills/): short rules, preloaded through its `skills:` field.
- **Its own brain** (knowledge/<agent>/): docs/ notes from the official documentation with source links, plus examples/ that were run and pass. Every agent reads its folder first ("Before you answer") and prefers it over memory. Each folder is ≤300 lines so this stays cheap.

## How work flows
- The orchestrator **runs experts in parallel** when their files don't overlap, **at most 3 at once** (enforced in settings). Dependent work runs in sequence.
- **Agents hand work to each other through the orchestrator.** Experts can't spawn agents; they end their reply with `Hand-off: <agent> — <what>`, and the orchestrator briefs that agent.
- Every brief has a "Done when…" check. The orchestrator runs it before committing.

## Hard rules
1. The main thread never calls `cv.*`.
2. `.delete()` every cv.Mat / MatVector / `contours.get(i)` in `finally`, before any `await`.
3. No unrelated `await` inside an IndexedDB transaction.
4. No uploads, analytics or third-party scripts. No secrets in the repo.

## Keep it cheap (docs/06-token-cost-workflow.md)
- One live session (Sonnet). Opus only as advisor: plan lock, same error twice, before "done". No agent teams.
- Two or three helpers per task. Haiku for tests, deploy checks and lookups.
- Plan mode before big changes. Briefs ≤10 lines, replies ≤20 lines, long output through `tail -n 40`.
- One task per session: check `/usage`, then `/clear`.
- Read docs/ before the web. Don't spawn an agent for a 5-line edit.
- Unattended: `claude -p "<brief>" --max-turns 40 --max-budget-usd 3`.
- Limits: agent ≤40 lines, skill ≤20, this file ≤60.

## Run locally
`python3 -m http.server 8080` then open http://localhost:8080 (camera works on localhost).
