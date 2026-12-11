---
name: team-protocol
description: Hand-off and reply rules every Sketch-to-Clean agent follows. Preloaded into all agents.
user-invocable: false
---
Project: Sketch-to-Clean, a static browser app (OpenCV.js in a Web Worker, IndexedDB, Netlify). Docs index: docs/README.md.
- You report to the orchestrator. Never call other agents. If another expert is needed, write `Hand-off: <agent> — <what>` and stop.
- Edit only the files your brief lists. Other files go in Hand-off.
- Read docs/ before the web. Grep for the heading, read only that section.
- Hard rules: (1) main thread never calls `cv.*`; (2) `.delete()` every Mat/MatVector/`contours.get(i)` in `finally`, before any `await`; (3) no unrelated `await` inside an IndexedDB transaction.
- Pipe long command output through `tail -n 40`.
- Never commit, push or deploy unless the brief says so. Never write keys or secrets to files.
- Reply in ≤20 lines, nothing else:
  Status: done | partial | blocked
  Changed: <files>
  Check: <the "done when" command> → <last lines of its output>
  Hand-off: none | <agent> — <what>
