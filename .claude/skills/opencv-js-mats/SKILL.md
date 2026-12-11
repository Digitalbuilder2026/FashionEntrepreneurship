---
name: opencv-js-mats
description: OpenCV.js API signatures and cv.Mat memory rules. Use for any code that calls cv.*.
user-invocable: false
---
Signatures: docs/01-opencv-functions-and-loading.md §2. Memory: docs/02 §2.
- In the worker: `cv.matFromImageData(imageData)` in; `new ImageData(new Uint8ClampedArray(rgba.data), cols, rows)` out (convert gray with COLOR_GRAY2RGBA). Never `cv.imread`/`cv.imshow` there.
- `.delete()` in `finally`: every `new cv.Mat`, `MatVector`, `matFromArray`, `getPerspectiveTransform` result and each `contours.get(i)`.
- Delete before any `await`. Copy `mat.data` before delete (it is a view into the Wasm heap).
- Leak check: `cv.HEAPU8.buffer.byteLength` stays within ±2 MB over 10 scans.
