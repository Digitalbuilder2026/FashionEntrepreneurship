# Loading opencv.js and knowing it is ready
Source: https://docs.opencv.org/4.13.0/d0/d84/tutorial_js_usage.html

- Get `opencv.js` from a release's docs zip, from `https://docs.opencv.org/{VERSION}/opencv.js`, or build it ("Build OpenCV.js"). We self-host 4.12.0 at `vendor/opencv/4.12.0/opencv.js`.
- Async load with a ready callback (docs):
  ```html
  <script async src="opencv.js" onload="onOpenCvReady();"></script>
  ```
- "The promise-typed `cv` object should be unwrap with `await` operator":
  ```js
  cv = (cv instanceof Promise) ? await cv : cv;
  ```
- Emscripten hook used by the docs' full example:
  ```js
  var Module = { onRuntimeInitialized() { /* OpenCV.js is ready */ } };
  ```
- Docs note: "You have to call delete method of cv.Mat to free memory allocated in Emscripten's heap."

## Project-specific (verified in examples/_load.js)
- The 4.12 build is a *thenable* whose `then()` hands back itself; `await cv` then loops forever. Strip `then` first (the `unthen` loader) — see docs/01 §4C in the project docs.
- In our app opencv.js loads only inside the worker with `importScripts`; `cv.imread`/`cv.imshow` need DOM elements, so the worker uses `cv.matFromImageData` instead.
