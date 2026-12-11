# Sketch-to-Clean

Turn a phone photo of a fashion sketch into clean, flat line art — in your browser, with nothing uploaded.

**Live app:** https://<your-site>.netlify.app · **How it works:** [how-it-works.html](how-it-works.html)

## Who it is for
Fashion design students who sketch on paper and need clean line art for portfolios, tech packs and class submissions.

## What it does
1. Take or choose a photo of a sketch. 2. The app finds the page, straightens it, and cleans the lines. 3. Adjust, save to your gallery, export.

## Computer vision techniques (and where they live)
| Technique | Course group / lab | File |
|---|---|---|
| Gaussian blur + Canny edges | A · Lab 08 | `js/pipeline.js` (`findPage`) |
| Contours + polygon approximation | B · Lab 05 | `js/pipeline.js` (`findPage`) |
| Perspective transform (homography) | B · Lab 11 | `js/pipeline.js` (`warp`) |
| Adaptive thresholding | A · Labs 01–02 | `js/pipeline.js` (`clean`) |
All run in a Web Worker (`scanner.worker.js`) with OpenCV.js; scans are stored in IndexedDB (`js/db.js`).

## Results
20-image test set: <N>/20 correct — see [How it works](how-it-works.html) for the table and two failure cases.

## Run locally
`python3 -m http.server 8080` → open http://localhost:8080

## Privacy
Photos never leave your device. Clearing site data deletes your scans.

## Credits
OpenCV.js (Apache 2.0) · built with a Claude Code agent team — see [docs/](docs/README.md).
