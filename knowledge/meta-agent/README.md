# knowledge/meta-agent — read all of this before answering
Covers: Agent and skill file formats (code.claude.com sub-agents, skills).
Size: 5 files, 77 lines / 5 KB with this index (cap 300 lines, 16 KB). Prefer these notes over memory; if they don't answer, end with `Hand-off: researcher — <question>`.

Files: docs/01-agent-files.md · docs/02-skill-files.md · examples/audit.sh · examples/sample/agents/contrast-auditor.md · examples/sample/skills/color-contrast-check/SKILL.md

Run: `bash audit.sh <repo-root>   ·   claude plugin validate examples/sample`
Verified (Dec 11, 2026):
- sample/ agent + skill: `claude plugin validate` passed
- audit.sh flagged 11 missing 'Before you answer' pointers and 2 docs with no source, before they were fixed; now PASS
