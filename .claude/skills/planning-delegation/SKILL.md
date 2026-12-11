---
name: planning-delegation
description: How the orchestrator plans, briefs, runs experts (in parallel when safe) and integrates their work.
user-invocable: false
---
Task board and brief template: docs/expert-roster.md §3.2–3.3.
- Big change → plan mode first. Lock the plan with the Opus advisor.
- Brief ≤10 lines: task id, agent, docs section to read, files owned, constraints, "Done when…", reply format.
- Parallel: at most 3 helpers at once, only when their file sets don't overlap (e.g. indexeddb-expert + ui-designer). Dependent work runs in sequence.
- Hand-offs go through you: read each "Hand-off:" line and brief the next agent yourself.
- Verify the "Done when" check yourself before committing. Then tell the user to /clear.
