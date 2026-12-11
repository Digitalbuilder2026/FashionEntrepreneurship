---
name: performance-budgets
description: Performance budgets — first load, scan time, memory, and cheap visual effects.
user-invocable: false
---
- First load: `ready` within 45 s on DevTools "Fast 4G"; repeat visits instant (immutable cache).
- Scan: ≤3 s for a 12 MP photo on a mid-range phone (detect on ~1000 px copy, warp at ≤3000 px).
- Memory: worker heap stable (±2 MB) over 10 scans; terminate the worker to reclaim after huge images.
- Main thread never blocked >50 ms by app code (no cv.* there).
- Visual effects: `backdrop-filter` only on small, static chrome.
