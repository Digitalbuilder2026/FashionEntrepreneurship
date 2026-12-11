# Web Workers, transfer, terminate
Sources: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers · https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects · https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate

- Workers "can't directly manipulate the DOM" or use some `window` methods.
- `importScripts('a.js', 'b.js')` (classic workers): loads and runs scripts **synchronously, in order**; if one can't load, `NETWORK_ERROR` is thrown and later code doesn't run.
- `myWorker.terminate()` stops the worker immediately (it doesn't finish its work).
- Errors: the worker's `onerror` receives an `ErrorEvent`; it "doesn't bubble and is cancelable"; call `preventDefault()` to stop the default action.
- Sub-workers must be same-origin; URLs resolve relative to the parent worker.
- Transferable objects "are only available in one context at a time. Following a transfer, the original object is no longer usable." An `ArrayBuffer` transfer is a "zero-copy operation."
- "Typed arrays like Int32Array and Uint8Array are serializable, but not transferable" — transfer `arr.buffer`: `worker.postMessage(arr, [arr.buffer])`; afterwards `arr.byteLength === 0` in the sender.
- ImageBitmap and OffscreenCanvas are transferable too.

## For this project
Classic worker + `importScripts(opencv.js)`; transfer the ImageBitmap in; post Blobs out; job timeout → `terminate()` → new worker (also frees the whole Wasm heap). Verified in examples/02.
