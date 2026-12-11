# 02 — WebAssembly speed, cv.Mat memory, and Web Workers

## 1. Why OpenCV.js is fast: WebAssembly in one page

- **WebAssembly (Wasm)** is a compact binary instruction format for a stack-based virtual machine. Browsers compile it to machine code ahead of execution, so it runs at **near-native speed**. It is **sandboxed and memory-safe**, and it follows the same-origin and permission rules as JavaScript (webassembly.org, MDN).
- OpenCV's C++ is compiled with **Emscripten**. The output is the Wasm module plus **JavaScript "glue"** that creates the `cv` API through *embind*. JS calls `cv.GaussianBlur(...)`, the glue forwards it into Wasm, and the pixel loops run as compiled C++ instead of interpreted JS.
- Key Wasm concepts (MDN): **Module** (compiled code), **Instance** (module plus its state), **Memory** (one resizable `ArrayBuffer` of linear memory), **Table**. Wasm **cannot touch the DOM**. JS moves pixels in (ImageData → Mat) and out (Mat → ImageData/canvas).
- `WebAssembly.instantiateStreaming()` compiles while the bytes download, but **only if the server sends `Content-Type: application/wasm`**. Otherwise it throws `TypeError` (see doc 04). The single-file opencv.js build embeds the wasm as base64 inside the JS, which avoids this issue but makes the file bigger.
- A strict Content-Security-Policy can block wasm compilation. If you add a CSP, include `'wasm-unsafe-eval'` in `script-src`.

## 2. Why every `cv.Mat` must be deleted

- A `cv.Mat` lives in the **Wasm heap**, not the JavaScript heap. The JS object is only a small handle (a pointer). JavaScript's garbage collector cannot see the pixel buffer, so **it never frees it**.
- The Emscripten embind docs: C++ objects created from JS "must be explicitly deleted with `.delete()`". They recommend `try … finally`, and say `FinalizationRegistry` is **not** a reliable cleanup mechanism.
- The opencv.js 4.x default heap is **128 MB** (`TOTAL_MEMORY = 134217728`). It can grow, up to the 1 GB maximum the build allows. A 12-megapixel phone photo as RGBA is about **48 MB**, and gray, blur and edges copies add more. **Leaking two or three Mats per scan crashes the app within a few scans**: `Cannot enlarge memory`, `abort()`, or a frozen tab.
- Growing memory never shrinks. Even without leaks, a huge photo leaves the heap large.

**Rules for agents (non-negotiable):**

1. Every `new cv.Mat()`, `new cv.MatVector()`, `cv.matFromArray`, `cv.matFromImageData`, `cv.getPerspectiveTransform(...)` result, and **every `contours.get(i)`** is deleted in a `finally`.
2. **Delete every Mat before any `await`.** An exception or cancellation during the await would otherwise leak it.
3. Copy data out before deleting: `new Uint8ClampedArray(mat.data)`. `mat.data` is a *view* into the Wasm heap and becomes invalid after `delete()` or a heap growth.
4. Downscale large inputs first (cap the long side at about 3000 px for the warp, about 1000 px for detection).
5. Optional: embind also defines `[Symbol.dispose]`, so `using m = new cv.Mat();` works in engines that support explicit resource management. Still keep `try/finally` as the baseline.
6. Helpers: `mat.isDeleted()`, `mat.clone()`.

```js
function withMats(n, fn) {            // tiny helper: allocate n Mats, always free them
  const mats = Array.from({ length: n }, () => new cv.Mat());
  try { return fn(...mats); } finally { mats.forEach(m => m.isDeleted() || m.delete()); }
}
```

**Leak check (dev builds):** log the heap size after each scan. If it keeps rising across 10 identical scans, something leaks.

```js
const heapMB = () => (cv.HEAPU8.buffer.byteLength / 1048576).toFixed(1);
```

## 3. Never freeze the page: run OpenCV in a Web Worker

Loading 11 MB of JS/Wasm and running Canny or warp on a 12 MP image can block for hundreds of milliseconds up to several seconds. On the main thread that freezes buttons, the camera preview and scrolling. **Architecture rule: the main thread never calls `cv.*`.**

```
 main thread (UI, camera, IndexedDB, DOM)          worker (scanner.worker.js)
 ───────────────────────────────────────          ─────────────────────────────
 createImageBitmap(file|video) ──postMessage──▶   importScripts(opencv.js, pipeline.js)
   (ImageBitmap is TRANSFERRED: zero-copy)        await cvReady() → post {type:'ready'}
                                                  ImageBitmap → OffscreenCanvas → ImageData
                                                  → cv pipeline (try/finally delete)
 ◀──postMessage {type:'result', id, blobs}──      OffscreenCanvas.convertToBlob(png/jpeg)
 save Blobs to IndexedDB, show result              post {type:'progress'|'error'|'fatal'}
```

### Message protocol (from the proven reference scanner)

| Direction | Message | Meaning |
|-----------|---------|---------|
| worker → main | `{type:'ready'}` | OpenCV initialized |
| worker → main | `{type:'fatal', message}` | Load failed: show Retry |
| main → worker | `{type:'scan', id, bitmap, settings}` | Transfer list `[bitmap]` |
| worker → main | `{type:'progress', id, stage}` | "edges", "warp", "threshold"… |
| worker → main | `{type:'result', id, original, result, thumb, meta}` | Blobs + corners + fallback flag |
| worker → main | `{type:'error', id, message}` | That one job failed; the worker is still alive |

### Client wrapper essentials (`scanner-client.js`)

```js
export function createScanner({ url = 'scanner.worker.js', loadTimeout = 45000, jobTimeout = 30000 } = {}) {
  let worker, ready, pending = new Map(), nextId = 1;
  function start() {
    worker = new Worker(url);                       // classic worker (importScripts)
    ready = new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('OpenCV took too long to load. Check your connection and retry.')), loadTimeout);
      worker.onmessage = (e) => {
        const m = e.data;
        if (m.type === 'ready') { clearTimeout(t); resolve(); return; }
        if (m.type === 'fatal') { clearTimeout(t); reject(new Error(m.message)); return; }
        const job = pending.get(m.id); if (!job) return;
        if (m.type === 'progress') job.onProgress?.(m.stage);
        else { clearTimeout(job.timer); pending.delete(m.id); m.type === 'result' ? job.resolve(m) : job.reject(new Error(m.message)); }
      };
      worker.onerror = (ev) => { ev.preventDefault(); clearTimeout(t); reject(new Error(ev.message || 'Worker crashed')); };
    });
  }
  function restart(reason = 'Scanner restarted') {
    worker?.terminate();                            // kills the thread AND frees its whole Wasm heap
    for (const j of pending.values()) { clearTimeout(j.timer); j.reject(new Error(reason)); }
    pending.clear(); start();
  }
  async function scan(bitmap, settings, onProgress) {
    await ready;
    const id = nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => restart('Scan timed out — engine restarted. Try a smaller photo.'), jobTimeout);
      pending.set(id, { resolve, reject, onProgress, timer });
      worker.postMessage({ type: 'scan', id, bitmap, settings }, [bitmap]);   // transfer, not copy
    });
  }
  start();
  return { get ready() { return ready; }, scan, restart };
}
```

### Facts behind the design (MDN)

- **Transferable objects**: `ArrayBuffer`, `ImageBitmap`, `OffscreenCanvas`, `MessagePort` and others are *moved* (zero-copy). The sender's copy becomes unusable. Typed arrays aren't transferable themselves; transfer `typedArray.buffer`.
- `worker.terminate()` stops the worker **immediately**, without letting it finish. That is the only guaranteed way to recover from a stuck Wasm loop, and it frees the worker's whole heap.
- `worker.onerror` gets an `ErrorEvent`; `preventDefault()` stops it reaching the console as uncaught.
- Workers have **no DOM**, but they do have `OffscreenCanvas` (with `convertToBlob({type, quality})`), `createImageBitmap`, `fetch` and **IndexedDB**.
- `importScripts` only exists in classic workers. If you prefer module workers, you must load opencv.js differently. Stick to classic workers.

### Encoding in the worker

`new OffscreenCanvas(w,h).getContext('2d').putImageData(img,0,0)` → `convertToBlob({type:'image/png'})` for the clean line art (sharp edges, small for black and white). Use JPEG 0.9 for the original and JPEG 0.82 for a thumbnail of about 360 px. Call `bitmap.close()` when done.

## Sources

- WebAssembly: https://webassembly.org/ · MDN concepts: https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts · MDN instantiateStreaming: https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static
- Emscripten embind memory management: https://emscripten.org/docs/porting/connecting_cpp_and_javascript/embind.html#memory-management
- OpenCV.js Mat basics: https://docs.opencv.org/4.13.0/de/d06/tutorial_js_basic_ops.html
- MDN Using Web Workers: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers · Transferable objects: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects · Worker.terminate: https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate · OffscreenCanvas: https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas
- Reference scanner (worker + client pattern): https://github.com/fenago/CVFinal
