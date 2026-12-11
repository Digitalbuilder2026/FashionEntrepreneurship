# knowledge/opencv-js-expert — read all of this before answering
Covers: OpenCV.js loading, Mat memory, Canny, contours, perspective warp, adaptive threshold (docs.opencv.org 4.13 + Emscripten embind).
Size: 10 files, 189 lines / 14 KB with this index (cap 300 lines, 16 KB). Prefer these notes over memory; if they don't answer, end with `Hand-off: researcher — <question>`.

Files: docs/01-loading-opencv-js.md · docs/02-mat-and-memory.md · docs/03-canny.md · docs/04-contours.md · docs/05-perspective-warp.md · docs/06-adaptive-threshold.md · examples/01-mat-lifecycle-no-leak.js · examples/02-find-page-corners.js · examples/03-warp-and-clean.js · examples/_load.js

No vendor/ yet (T2 adds it)? Get the same build: `curl -sL https://registry.npmjs.org/@techstark/opencv-js/-/opencv-js-4.12.0-release.1.tgz | tar -xz -C /tmp` → /tmp/package/dist/opencv.js
Run: `node <file> path/to/opencv.js  (default: vendor/opencv/4.12.0/opencv.js)`
Verified (Dec 11, 2026):
- 01 no leak: heap 128 MB → 128 MB over 50 runs
- 02 page corners exact (max error 0.0 px)
- 03 500×400 flat page; shadowed paper 219 vs 171 gray before, 99.0% white after; line kept
