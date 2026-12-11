# 01 — OpenCV.js functions and loading (Sketch-to-Clean)

**Goal.** A fashion student photographs a pencil sketch on paper with a phone or webcam. The app finds the page, flattens it to a straight-on view, and turns it into crisp black lines on white. Everything runs in the browser: no photo ever leaves the device.

## 1. The pipeline

| # | Step | OpenCV.js call | Why | Course group / lab |
|---|------|----------------|-----|--------------------|
| 0 | Read pixels | `cv.imread(canvas)` (main thread) or `cv.matFromImageData(imageData)` (worker) | Gets the photo into a `cv.Mat` (RGBA, `CV_8UC4`) | — |
| 1 | Downscale | `cv.resize(src, small, dsize, 0, 0, cv.INTER_AREA)` | Detection works on a smaller copy (longest side about 1000 px): faster, and uses less memory | — |
| 2 | Grayscale | `cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY)` | Edges and thresholds need one channel | A |
| 3 | Smooth | `cv.GaussianBlur(gray, blur, new cv.Size(5,5), 0, 0, cv.BORDER_DEFAULT)` | Removes paper grain and noise before edge detection | A, filtering (Lab 08) |
| 4 | Edges | `cv.Canny(blur, edges, 75, 200, 3, false)` | Outlines the page against the table | A, edges (Lab 08) |
| 4b | (optional) Close gaps | `cv.dilate(edges, edges, kernel)` | Joins broken page edges | A |
| 5 | Contours | `cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)` | Finds outer shapes | B, contours (Lab 05) |
| 6 | Pick the page | `cv.contourArea(c)`, `cv.arcLength(c, true)`, `cv.approxPolyDP(c, approx, 0.02*peri, true)` | Largest contour that simplifies to **4 points** and covers at least ~20% of the image | B (Lab 05) |
| 7 | Order corners | plain JS (top-left, top-right, bottom-right, bottom-left using x+y and y−x) | `getPerspectiveTransform` needs points in a matching order | — |
| 8 | Homography | `cv.getPerspectiveTransform(srcPts, dstPts)`, with both as `cv.matFromArray(4,1,cv.CV_32FC2,[…])` | 3×3 matrix (`CV_64FC1`) | B, alignment (Lab 11) |
| 9 | Flatten | `cv.warpPerspective(src, warped, M, new cv.Size(w,h), cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar())` | Straight-on "scanned" page. Scale the corners back up to the full-size image first. | B (Lab 11) |
| 10 | Clean lines | `cv.cvtColor(warped, g2, cv.COLOR_RGBA2GRAY)` then `cv.adaptiveThreshold(g2, clean, 255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY, 25, 10)` | Black lines on pure white, even when the lighting is uneven | A, thresholding (Labs 01–02) |
| 11 | (optional) Despeckle | `cv.medianBlur(clean, clean, 3)` | Removes salt-and-pepper dots | A (Lab 10, restoration) |
| 12 | Show | `cv.imshow(canvas, clean)` (main thread) or `new ImageData(...)` → `postMessage` (worker) | Display / save | — |

The assignment asks for **at least 3 techniques from at least 2 groups**. This pipeline covers thresholding, filtering and edges, contours, and perspective alignment, which spans groups **A and B**. Group C is optional.

**Fallback (required for the "failure cases" section).** If no 4-point contour is found (cropped page, busy background, white paper on a white table), skip steps 7–9. Threshold the whole image and show a notice: "Couldn't find the page edges — using the whole photo." Optionally let the user drag 4 corner handles by hand.

**Tuning ranges to expose as settings.** Canny low/high: 50–100 / 150–250. Threshold `blockSize`: odd values from 15 to 41. `C`: 5–15. Higher C gives whiter paper but thinner lines. Pencil sketches usually look best around blockSize 25–31 and C 8–12. Save these in IndexedDB `settings` (see doc 03).

## 2. Exact signatures (from the OpenCV.js 4.13 docs)

```text
cv.imread(imageSource)                     -> Mat CV_8UC4 (RGBA). imageSource = <img>/<canvas> element or id
cv.imshow(canvasSource, mat)               (8-bit is shown as-is)
cv.matFromImageData(imageData)             -> Mat CV_8UC4  (worker-safe: no DOM needed)
cv.cvtColor(src, dst, code, dstCn = 0)
cv.GaussianBlur(src, dst, ksize, sigmaX, sigmaY = 0, borderType = cv.BORDER_DEFAULT)
cv.Canny(image, edges, threshold1, threshold2, apertureSize = 3, L2gradient = false)
cv.findContours(image, contours /*MatVector*/, hierarchy /*Mat*/, mode, method, offset = new cv.Point(0,0))
    // image: 8-bit, 1 channel, binary; objects WHITE on black
cv.contourArea(contour, oriented = false)
cv.arcLength(curve, closed)
cv.approxPolyDP(curve, approxCurve, epsilon, closed)          // Douglas–Peucker
cv.getPerspectiveTransform(src /*4 pts CV_32FC2*/, dst)       -> Mat 3x3
cv.warpPerspective(src, dst, M, dsize, flags = cv.INTER_LINEAR, borderMode = cv.BORDER_CONSTANT, borderValue = new cv.Scalar())
cv.adaptiveThreshold(src /*8-bit 1ch*/, dst, maxValue, adaptiveMethod, thresholdType, blockSize /*odd ≥3*/, C)
    // adaptiveMethod: cv.ADAPTIVE_THRESH_MEAN_C | cv.ADAPTIVE_THRESH_GAUSSIAN_C
    // thresholdType:  cv.THRESH_BINARY | cv.THRESH_BINARY_INV
```

`cv.imread` and `cv.imshow` touch DOM elements, so they **do not work inside a Web Worker**. In the worker, use `ImageBitmap → OffscreenCanvas → getImageData → cv.matFromImageData`, and to get results out use `new ImageData(new Uint8ClampedArray(mat.data), cols, rows)` (the Mat must be RGBA; convert gray with `cv.COLOR_GRAY2RGBA`).

## 3. Reference implementation of steps 2–9 (worker side)

```js
function findPage(src /* RGBA Mat, already downscaled */) {
  const gray = new cv.Mat(), blur = new cv.Mat(), edges = new cv.Mat();
  const contours = new cv.MatVector(), hierarchy = new cv.Mat();
  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
    cv.GaussianBlur(gray, blur, new cv.Size(5, 5), 0);
    cv.Canny(blur, edges, 75, 200);
    cv.findContours(edges, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
    const minArea = 0.2 * src.rows * src.cols;
    let best = null, bestArea = 0;
    for (let i = 0; i < contours.size(); i++) {
      const c = contours.get(i);                 // get() returns a NEW Mat: delete it
      try {
        const area = cv.contourArea(c);
        if (area < minArea || area <= bestArea) continue;
        const approx = new cv.Mat();
        try {
          cv.approxPolyDP(c, approx, 0.02 * cv.arcLength(c, true), true);
          if (approx.rows === 4) { best = Array.from(approx.data32S); bestArea = area; }
        } finally { approx.delete(); }
      } finally { c.delete(); }
    }
    return best ? orderCorners(best) : null;     // plain JS numbers, safe to keep
  } finally {
    gray.delete(); blur.delete(); edges.delete(); contours.delete(); hierarchy.delete();
  }
}

function orderCorners(flat) {                     // [x0,y0,x1,y1,...] -> TL,TR,BR,BL
  const p = [0, 2, 4, 6].map(i => ({ x: flat[i], y: flat[i + 1] }));
  const s = p.map(q => q.x + q.y), d = p.map(q => q.y - q.x);
  return [p[s.indexOf(Math.min(...s))], p[d.indexOf(Math.min(...d))],
          p[s.indexOf(Math.max(...s))], p[d.indexOf(Math.max(...d))]];
}

function warp(src, corners /* TL,TR,BR,BL in src coords */) {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const [tl, tr, br, bl] = corners;
  const w = Math.round(Math.max(dist(tl, tr), dist(bl, br)));
  const h = Math.round(Math.max(dist(tl, bl), dist(tr, br)));
  const s = cv.matFromArray(4, 1, cv.CV_32FC2, corners.flatMap(q => [q.x, q.y]));
  const d = cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, w - 1, 0, w - 1, h - 1, 0, h - 1]);
  const M = cv.getPerspectiveTransform(s, d);
  const out = new cv.Mat();
  try {
    cv.warpPerspective(src, out, M, new cv.Size(w, h), cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar());
    return out;                                    // caller owns and deletes `out`
  } finally { s.delete(); d.delete(); M.delete(); }
}
```

## 4. Loading opencv.js and knowing when it is ready

`opencv.js` is an Emscripten build. The single file (about 10.9 MB for 4.12, with the wasm embedded as base64) defines a global `cv`. How you wait for it depends on the build:

**A. Main thread, classic `<script>` (the docs' "Using OpenCV.js" pattern):**

```html
<script>
  var Module = { onRuntimeInitialized() { document.dispatchEvent(new Event('opencv-ready')); } };
</script>
<script async src="vendor/opencv/4.12.0/opencv.js"></script>
```

**B. The docs' promise-style pattern (4.x builds where `cv` may be a Promise/thenable):**

```js
cv = (cv instanceof Promise) ? await cv : cv;
```

**C. Pitfall: the 4.12 build is a "thenable" that resolves to itself.** `cv.then(cb)` calls `cb(Module)`, and `Module` still has `.then`. When `await` or `Promise.resolve` sees a thenable, it calls `.then` again, forever, and the app hangs on "Loading…". Proven fix (from the course's reference scanner, github.com/fenago/CVFinal): strip `then` before resolving, and box the value.

```js
const unthen = (m) => { if (m && typeof m.then === 'function') { try { delete m.then; } catch (_) {} if (typeof m.then === 'function') m.then = undefined; } return m; };
async function cvReady() {
  let c = self.cv;
  if (c instanceof Promise) c = await c.then(m => ({ m: unthen(m) })).then(b => b.m);
  else if (c && typeof c.then === 'function') c = await new Promise(r => c.then(m => r({ m: unthen(m) }))).then(b => b.m);
  if (!c.Mat) await new Promise(r => { c.onRuntimeInitialized = r; });
  self.cv = c;
  return c;
}
```

**D. In a Web Worker (recommended, see doc 02):** use a **classic** worker (`new Worker('scanner.worker.js')`, without `type:'module'`), call `importScripts('vendor/opencv/4.12.0/opencv.js')`, then `await cvReady()`, then `postMessage({type:'ready'})`. The UMD wrapper sets `self.cv` when `importScripts` exists.

**Readiness UX.** Show "Loading vision engine… (≈11 MB, first visit only)". Give it a 45 s timeout with a Retry button. Disable the capture button until `ready` arrives.

## 5. Agent checklist

- [ ] Detection runs on a downscaled copy; the warp uses corners scaled back to the full-size image.
- [ ] Every `new cv.Mat()`, `MatVector`, and every `contours.get(i)` is `.delete()`d in a `finally`.
- [ ] The 4-point fallback path exists and is shown to the user.
- [ ] Threshold parameters are user-adjustable and saved.
- [ ] No `cv.imread`/`cv.imshow` calls inside the worker.

## Sources

- OpenCV.js tutorials root: https://docs.opencv.org/4.13.0/d5/d10/tutorial_js_root.html
- Using OpenCV.js: https://docs.opencv.org/4.13.0/d0/d84/tutorial_js_usage.html
- Getting started with images (imread/imshow): https://docs.opencv.org/4.13.0/df/d24/tutorial_js_image_display.html
- Image processing (cvtColor, thresholding, smoothing, Canny): https://docs.opencv.org/4.13.0/d2/df0/tutorial_js_table_of_contents_imgproc.html
- Contours: https://docs.opencv.org/4.13.0/d5/daa/tutorial_js_contours_begin.html and https://docs.opencv.org/4.13.0/dc/dcf/tutorial_js_contour_features.html
- Geometric transformations: https://docs.opencv.org/4.13.0/dd/d52/tutorial_js_geometric_transformations.html
- Thresholding: https://docs.opencv.org/4.13.0/d7/dd0/tutorial_js_thresholding.html
- Reference app (course example): https://cvfinal-doc-scanner.netlify.app/ — source: https://github.com/fenago/CVFinal
