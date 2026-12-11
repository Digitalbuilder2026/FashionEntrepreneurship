# knowledge/ui-designer-apple-liquid-glass — read all of this before answering
Covers: HIG Materials/Liquid Glass, Color, visual Accessibility.
Size: 6 files, 111 lines / 10 KB with this index (cap 300 lines, 16 KB). Prefer these notes over memory; if they don't answer, end with `Hand-off: researcher — <question>`.

Files: docs/01-hig-materials-liquid-glass.md · docs/02-hig-color.md · docs/03-hig-accessibility-visual.md · examples/01-check-glass.js · examples/01-glass-toolbar.html · examples/02-contrast-on-glass.js

Run: `node <file>  (Chromium)`
Verified (Dec 11, 2026):
- 01 glass only on the toolbar, canvas unblurred, 44 px targets, solid toolbar under prefers-contrast: more
- 02 contrast: 5.00:1 worst case at 0.55 white glass over black; accent button 5.77:1. Caught our own wrong claim that 0.55 fails
