# What QA proves for Sketch-to-Clean (from the assignment brief + project docs)
Sources: Computer_Vision_Final.odt from the project owner (No public link; ask the owner) · project docs/05-hangs-and-devtools-recovery.md

- Brief: "Build a test set of at least 20 images with known right answers." The How it works page shows the score (accuracy, a count error, or a small confusion table) and **two images where it gets it wrong and why**.
- Brief: must "open on the first try on a laptop and a phone, with no sign-in and no setup." Test at a phone viewport (e.g. 390×844) and a laptop one.
- Brief: images are processed on the device — test that no request carries image data (route/inspect requests).
- Our right answer per image: the 4 page corners (± 15 px at detection scale) or "no page" for failure photos.
- Required tests: corners found; fallback flagged; worker heap stable (±2 MB) over 10 scans; forced hang → restart → next scan works; two tabs → "close other tabs" message (not a hang); save/list/delete/reset; zero console errors.
- results.json row: `{ image, expected, cornersFound, usedFallback, cornerErrorPx, ms, pass, note }`.
