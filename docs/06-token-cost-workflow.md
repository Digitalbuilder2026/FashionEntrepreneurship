# 06 — Lowering the cost of "synthetic employees" (token-reduction workflow)

This doc reviews the setup guide "How I run AI agents without burning through tokens" (Othmar Casilla, Dec 2026) against Claude Code's official cost documentation, then gives a recommended workflow for building the Sketch-to-Clean app with a small agent team.

## 1. The guide in one line

> "Expensive models decide, cheap models do the volume, and a tiny model checks before anything big gets spent."

That principle is sound and matches Anthropic's own guidance. The tools the guide uses to get there are a mix of official features and third-party add-ons.

## 2. What to adopt and what to skip

| Guide step | What it is | Verdict |
|-----------|-----------|---------|
| 1a. Sonnet runs the session | Official model choice | **Adopt.** Sonnet costs half as much as Opus per token and handles most coding well. |
| 1b. Haiku subagents (`~/.claude/agents/*.md` with `model: haiku`) for searching and reading | Official subagents | **Adopt.** Haiku is about 20× cheaper than Sonnet on input. Also keeps noisy output out of the main context. |
| 1c. `"advisorModel": "opus"`: Opus consulted at checkpoints | Official setting (`--advisor` / `advisorModel`; the advisor must rank at or above the main model) | **Adopt.** You pay Opus prices only for short, high-value decisions. |
| 2. DeepAstra: Codex CLI + DeepSeek for bulk code | Third-party repo + another vendor's API | **Skip for now.** Its own README says lower total cost is *not guaranteed*. It adds a second API key, a second bill, and sends your code to another provider. Worth trying only once the workflow below is stable. |
| 3. Jev skill-picker hook (posts every prompt to api.typesafe.ai) | Third-party hook + paid API | **Skip.** Every prompt goes to an outside service. Claude Code already chooses skills from their descriptions. |
| 4. jev-belay Stop hook ("prove tests pass") | Third-party plugin | **Replace** with a free Stop hook or a clear "definition of done" (below). The idea is good; the dependency isn't needed. |
| 5. Chisle (terse output) + CLAUDE.md under 60 lines | Third-party plugin + a context habit | **Keep the habit, skip the plugin.** A short CLAUDE.md and "be brief" instructions do most of the work. Output tokens are the expensive ones, though, so terse output does help. |
| Keys & spend limits first | Hygiene | **Adopt, step zero.** Keys in a `.gitignore`d `.env` or shell profile, never committed or pasted into chat; spend limits in every console. |

**Summary:** keep the philosophy and the official half (Sonnet + Haiku + Opus advisor + short context + spend caps). Drop the four third-party services. Each one adds a key, a bill, a data-exposure surface and something to debug, and only one of them (DeepAstra) is a direct cost play, with no guaranteed savings.

## 3. Why past projects were expensive (most likely)

1. **Agent teams / many parallel agents.** Anthropic's docs: agent teams use **about 7× more tokens** than a standard session when teammates run in plan mode. Each teammate has its own full context window and re-reads the same files. A "team of 6 synthetic employees" on Opus can easily cost 10–20× a single session.
2. **Everything on the top model.** Opus 5.5 output costs $20 per million tokens, Sonnet $10, Haiku $0.50.
3. **Context that never resets.** Long sessions resend the whole history every turn. Cache reads are cheap, but a growing context still costs more on each turn and invites compaction.
4. **Re-doing research.** Every agent that searches the web for "how does OpenCV.js load" pays again. **That's why this docs folder exists:** agents read it instead of researching.
5. **Unattended loops with no cap.** An agent stuck fixing the same test can burn hours.

### Price reference (API, per million tokens; claude.com/pricing)

| Model | Input | Output | Cache read | Use it for |
|-------|-------|--------|-----------|-----------|
| Opus 5.5 | $4 | $20 | $0.20 | Architecture, hard bugs, final review (advisor) |
| Sonnet 5.5 | $2 | $10 | $0.10 | The lead session that writes most code |
| Haiku 5.5 | $0.10 | $0.50 | $0.01 | Searching, reading docs, running tests, summarizing logs |

(Haiku prices are for prompts up to 100K tokens. Subscription plans: Pro $20/mo, Max $100, Ultra $200. For a student project, a flat plan is usually cheaper and more predictable than pay-as-you-go API keys.)

## 4. Recommended workflow: "one lead, cheap hands, expensive advisor"

Instead of a big agent team, use **one Sonnet lead session** that delegates to **narrow Haiku subagents** and consults an **Opus advisor** at checkpoints. The "synthetic employees" are subagent definitions, not separate always-on teammates.

```
Opus advisor ── consulted only at: plan lock · same error twice · before "done"
      │
Sonnet LEAD (one session, writes code, owns git)
      ├── haiku  "researcher"   – reads docs/ and the web, returns ≤20-line answers
      ├── haiku  "tester"       – runs tests / Playwright, returns only failures (tail)
      └── sonnet "cv-engineer"  – only for pipeline.js / worker changes (optional)
```

### Hour-one setup

1. **Budget guardrails.** Set a monthly spend limit in the Anthropic console (if using API keys). For any unattended run: `claude -p "…" --max-budget-usd 5 --max-turns 40`. Spend can overshoot by about one response.
2. **Default model and advisor.** In `.claude/settings.json`:
   ```json
   { "model": "sonnet", "advisorModel": "opus" }
   ```
3. **Two or three subagents.** Example `.claude/agents/researcher.md`:
   ```markdown
   ---
   name: researcher
   description: Answers questions by reading docs/ first, then the web. Use for any "how does X work" question.
   model: haiku
   tools: Read, Grep, Glob, WebFetch
   ---
   Read docs/README.md and the relevant docs/0X file first. Only search the web if the answer is not there.
   Reply in at most 20 lines with the answer and one source link. No preamble.
   ```
   `.claude/agents/tester.md`: `model: haiku`, `tools: Bash, Read`. "Run the tests; reply with PASS, or the failing test names plus the last 30 lines of output."
4. **Short CLAUDE.md (under 60 lines).** Stack, folder layout, the three hard rules (main thread never calls `cv.*`; delete every Mat; no awaits inside IndexedDB transactions), the test command, and "read docs/ before researching". Move everything else into docs/ or skills, which load only when needed.
5. **Trim noisy output with a hook.** E.g. a PreToolUse hook that pipes test commands through `tail -n 100`, so 5,000-line logs never enter context.
6. **Disable unused MCP servers** (`/mcp`). Each one's tool list costs context on every turn. Prefer CLI tools (`gh`, `netlify`) to MCP where both exist.

### Daily habits

- **One task per session; `/clear` between tasks** (free). Use `/compact Focus on <X>` when a task runs long.
- **Plan mode first** for anything non-trivial. A 2-minute plan is cheaper than a 30-minute wrong turn.
- **Write specific prompts:** file names, acceptance criteria, "done when…". Vague prompts make agents explore and read everything.
- **Check `/usage` and `/context`** at the end of each session. Learn what costs what.
- **Lower `/effort`** for routine edits. Raise it only for hard bugs.
- **Definition of done** in every task brief: "tests pass (paste the output), no console errors, Mat count stable after 10 scans". This replaces the paid "belay" plugin.
- **Shut down background agents** when they're done. Don't leave scheduled tasks or loops running.

### If you still want a parallel team

Keep it to **2–3 teammates on Sonnet**, give each a single file area (UI / worker+pipeline / IndexedDB), give each a short spawn prompt that points at the right docs/ file, and shut them down when their slice merges. Never run teammates on Opus.

## 5. Suggested build plan for Sketch-to-Clean (cost-aware)

| Phase | Who | Rough effort |
|-------|-----|--------------|
| 1. Plan & skeleton (static files, `_headers`, worker stub, db.js) | Sonnet lead in plan mode → Opus advisor reviews plan | 1 session |
| 2. CV pipeline in worker (doc 01–02) | Sonnet lead (or cv-engineer subagent), tester subagent | 1–2 sessions |
| 3. IndexedDB gallery + settings (doc 03) | Sonnet lead | 1 session |
| 4. Netlify deploy + Help page (doc 04–05) | Sonnet lead, Haiku researcher for any gaps | 1 session |
| 5. "How it works" page, 20-image test, README | Sonnet lead; Opus advisor final review | 1 session |

## Sources

- Claude Code — Manage costs effectively: https://code.claude.com/docs/en/costs
- Claude Code — Advisor: https://code.claude.com/docs/en/advisor
- Claude Code — Subagents: https://code.claude.com/docs/en/sub-agents
- Claude Code — Agent teams: https://code.claude.com/docs/en/agent-teams
- Claude pricing: https://claude.com/pricing
- Setup guide reviewed: "How I run AI agents without burning through tokens" (Othmar Casilla, Dec 2026), user-supplied PDF
- DeepAstra (reviewed, not recommended yet): https://github.com/ItsssssJack/DeepAstra
