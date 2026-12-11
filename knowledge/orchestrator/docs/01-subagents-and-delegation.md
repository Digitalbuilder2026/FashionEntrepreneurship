# Subagents: how delegation really works
Source: https://code.claude.com/docs/en/sub-agents

- "Each subagent runs in its own context window with a custom system prompt, specific tool access…" It "does that work in its own context and returns only the summary." Its requests count toward the same usage limits.
- Claude picks a subagent from its `description`. Keep descriptions short: combined descriptions over 15,000 tokens trigger a startup warning.
- A subagent gets its own system prompt (the agent file body) + environment details, **not** the Claude Code system prompt.
- `skills:` preloads "the full skill content", up to 32 skills. Skills with `disable-model-invocation: true` can't be preloaded.
- `maxTurns`: at the limit the output comes back marked partial; you can resume that subagent instead of starting over.
- Running as the main thread (`agent` setting / `claude --agent`), `Agent(a, b)` in `tools` restricts which types you may spawn. In a subagent the list is ignored. Leaving `Agent` out means no spawning at all, which is why our experts hand work back to you.
- Nesting: by default subagents may spawn up to three layers deep; `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` changes it (ours is 1).
- Custom subagents spawned from the main conversation start in the background by default. Background subagents lose most built-in tools except Read, Grep, Glob, Bash, Edit, Write, Skill, SendMessage and a few others.
