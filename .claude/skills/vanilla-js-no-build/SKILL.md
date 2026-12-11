---
name: vanilla-js-no-build
description: Code conventions — plain ES modules, no framework, no bundler, no build step.
user-invocable: false
---
- Plain ES modules loaded by `<script type="module">`; the worker is a classic script.
- No npm runtime dependencies. Dev-only tools (Playwright) live in tests/.
- Small files with one owner each (see docs/expert-roster.md §1 "Owns").
- Relative paths only, so the site works from any Netlify URL.
- Prefer clear names and short functions a student can explain in a pitch.
