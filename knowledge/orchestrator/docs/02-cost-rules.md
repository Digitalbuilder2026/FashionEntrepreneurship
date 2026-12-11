# Cost rules the orchestrator enforces
Source: https://code.claude.com/docs/en/costs (+ project docs/06-token-cost-workflow.md)

- "Token costs scale with context size." Prompt caching and auto-compaction help, but stale context still costs on every message.
- "Clear between tasks: Use `/clear` to start fresh when switching to unrelated work." `/rename` first, `/resume` to return.
- "Delegate verbose operations to subagents": test runs, logs and doc fetches stay in the helper's context; only the summary comes back.
- "Agent teams use approximately 7x more tokens than standard sessions…" We don't use agent teams.
- "Use plan mode for complex tasks" (Shift+Tab) to avoid expensive rework.
- Write specific prompts: vague asks make Claude read many files.
- Prefer CLI tools (`gh`) over MCP servers; disable unused servers with `/mcp`; check `/context`.
- Hooks can trim output before Claude sees it (e.g. only the last 100 lines of test output).
- Project caps: ≤3 helpers at once, briefs ≤10 lines, replies ≤20 lines, Opus only as advisor.
