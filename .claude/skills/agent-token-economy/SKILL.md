---
name: agent-token-economy
description: Keep agents, skills and CLAUDE.md small and cheap; audit token usage after each task.
user-invocable: false
---
Source: docs/06-token-cost-workflow.md and code.claude.com/docs/en/costs.
- Agent descriptions ≤25 words; agent bodies ≤40 lines; skills ≤20 lines (preloaded skills cost tokens on every agent start); CLAUDE.md ≤60 lines.
- Each agent's own brain, knowledge/<agent>/ (docs/ with source links + runnable examples/), stays ≤300 lines in all: it is read at every start (~4k tokens). Add a note only when it saves a web fetch; replace, don't append.
- Subagents use `omitClaudeMd: true` and get rules from team-protocol.
- Models: Haiku for tests/deploy checks/lookups, Sonnet for code, Opus only as advisor.
- Every agent has `maxTurns`; no agent lists the Agent tool (one level of delegation).
- After each task: check /usage; if a task overspent, find the cause (long file reads, noisy output, wrong model) and trim it.
- Check: `bash knowledge/meta-agent/examples/audit.sh .` (caps, folders, sources, skill names).
