# Agent files (.claude/agents/<name>.md)
Source: https://code.claude.com/docs/en/sub-agents

- YAML frontmatter between `---`, then the system prompt in Markdown. "Only `name` and `description` are required."
- Field names are camelCase and must match exactly: "Claude Code ignores a field it doesn't recognize without reporting an error." **A typo silently does nothing**, so validate.
- Fields: `description`, `tools`, `disallowedTools`, `model`, `permissionMode`, `mcpServers`, `hooks`, `maxTurns`, `autoCompactWindow`, `skills`, `initialPrompt`, `memory`, `effort`, `background`, `omitClaudeMd`, `isolation`.
- `tools`: omitted means inherit every tool. If nothing in the list resolves, the agent fails to launch. Preload skills with `skills:`, not by listing `Skill`.
- `skills:` injects full content at start (first 32 names). Missing or disabled skills are skipped with only a debug-log warning, so check names against `.claude/skills/`.
- Body = the agent's whole system prompt (no Claude Code system prompt). Keep it short: it loads on every spawn.
- Project agents are checked into git; after adding one, restart Claude Code if it isn't found.
- Check: `claude plugin validate .claude/agents` (also checks skills and commands in a directory).
