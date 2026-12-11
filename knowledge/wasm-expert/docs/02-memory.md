# WebAssembly.Memory (the heap behind every cv.Mat)
Source: https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/Memory

- "A resizable ArrayBuffer or SharedArrayBuffer that holds raw bytes of memory accessed by a WebAssembly.Instance."
- `new WebAssembly.Memory({ initial: 10, maximum: 100 })` — sizes in pages; **each page is 64 KiB**.
- `memory.buffer` returns the current buffer. `memory.grow(n)` adds n pages and **"Detaches the previous buffer."**
- Wasm memory is always little-endian; use `DataView` for multi-byte values in JS.
- Unshared by default; `shared: true` gives a SharedArrayBuffer.

## Why it matters here (verified in examples/03)
- After the heap grows, every old typed-array view (e.g. a stored `mat.data`) has `byteLength 0`. Re-read views after any call that may allocate; copy pixels out immediately (`new Uint8ClampedArray(mat.data)`).
- Memory only grows; it never shrinks. The 4.12 opencv.js heap starts at 128 MB. To give memory back, `worker.terminate()` and start a new worker.
- Emscripten embind: C++ objects made from JS (every `cv.Mat`) must be freed with `.delete()`; JS garbage collection does not free them. https://emscripten.org/docs/porting/connecting_cpp_and_javascript/embind.html#memory-management
