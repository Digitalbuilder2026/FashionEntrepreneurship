# cv.Mat basics and delete()
Source: https://docs.opencv.org/4.13.0/de/d06/tutorial_js_basic_ops.html · Emscripten: https://emscripten.org/docs/porting/connecting_cpp_and_javascript/embind.html#memory-management

- Constructors: `new cv.Mat()`, `new cv.Mat(size, type)`, `new cv.Mat(rows, cols, type)`, `new cv.Mat(rows, cols, type, new cv.Scalar())`.
- Static: `cv.Mat.zeros|ones|eye(rows, cols, type)`. Factories: `cv.matFromArray(rows, cols, type, array)`, `cv.matFromImageData(imgData)`.
- Docs: "Don't forget to delete cv.Mat when you don't want to use it any more."
- MatVector: `push_back(mat)`, `get(i)`. Docs: delete the Mat, the MatVector **and** "cnt (the Mat you get from MatVector)".
- Copy: `src.clone()` or `src.copyTo(dst, mask)`. Convert: `src.convertTo(dst, rtype, alpha=1, beta=0)`.
- Debug tip from docs: "src.type() is very important while debugging because a large number of errors in OpenCV.js code are caused by invalid data type."
- Pixel access: `mat.data` (Uint8Array for CV_8U), `data32S`, `data32F`, `data64F`; "Data manipulation is only valid for continuous Mat" (`isContinuous()`). `ucharPtr(i, j)` returns the pixel's channels.
- Emscripten embind: objects created from JS must be freed with `.delete()`; use `try…finally`. `mat.isDeleted()` reports state.

## Rules we derive
- `.delete()` in `finally`, before any `await`. Copy `mat.data` out first: it is a view into the Wasm heap.
- Heap (`cv.HEAPU8.buffer.byteLength`) starts at 134217728 bytes (128 MB) in the 4.12 build and never shrinks.
