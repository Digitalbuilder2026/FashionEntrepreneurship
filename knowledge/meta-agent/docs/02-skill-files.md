# Skill files (.claude/skills/<name>/SKILL.md)
Source: https://code.claude.com/docs/en/skills

- Frontmatter fields are lowercase-with-hyphens (except `when_to_use`). All fields are optional; `description` is recommended. Unknown fields are ignored silently.
- `name` defaults to the folder name. `description` + `when_to_use` are truncated at **1,536 characters** in the listing: put the key use case first.
- "Keep `SKILL.md` under 500 lines." Move detail into supporting files and say in SKILL.md when to read each.
- "Once a skill loads, its content stays in context across turns, so every line is a recurring token cost." That's why our cap is ≤20 lines.
- With many skills, the listing drops some descriptions to fit its character budget. Our `skillOverrides: name-only` keeps the main listing tiny; experts get their skills by preload.
- `disable-model-invocation: true` blocks preloading into subagents. Don't set it on team skills.
