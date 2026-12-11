// Classic worker: loads OpenCV once, runs Pipeline.run for each scan, encodes Blobs.
// Protocol: docs/contracts.md (worker). The main thread never touches cv.*.
'use strict';

const MAX_INPUT_SIDE = 3000;   // cap the decoded photo (Wasm heap starts at 128 MB)
const THUMB_SIDE = 360;
const DEBUG_HEAP = new URLSearchParams(self.location.search).get('debug') === 'heap';

// The 4.12 build is a thenable that resolves to itself; strip `then` so await cannot loop (docs/01 §4C).
const unthen = (m) => { if (m && typeof m.then === 'function') { try { delete m.then; } catch (_) {} if (typeof m.then === 'function') m.then = undefined; } return m; };
async function cvReady() {
  let c = self.cv;
  if (c instanceof Promise) c = await c.then((m) => ({ m: unthen(m) })).then((b) => b.m);
  else if (c && typeof c.then === 'function') c = await new Promise((r) => c.then((m) => r({ m: unthen(m) }))).then((b) => b.m);
  if (!c.Mat) await new Promise((r) => { c.onRuntimeInitialized = r; });
  self.cv = c;
  return c;
}

let cv = null;
const loading = (async () => {
  try {
    importScripts('vendor/opencv/4.12.0/opencv.js', 'js/pipeline.js');
    cv = await cvReady();
    if (!self.Pipeline) throw new Error('Pipeline did not load');
    self.postMessage({ type: 'ready' });
  } catch (err) {
    self.postMessage({ type: 'fatal', message: 'Could not load the vision engine: ' + (err && err.message || err) });
  }
})();

function canvasFrom(source, w, h) {
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (source instanceof ImageData) ctx.putImageData(source, 0, 0);
  else ctx.drawImage(source, 0, 0, w, h);
  return canvas;
}

async function handleScan({ id, bitmap, settings }) {
  const progress = (stage) => self.postMessage({ type: 'progress', id, stage });
  try {
    progress('decode');
    let w = bitmap.width, h = bitmap.height;
    const k = Math.min(1, MAX_INPUT_SIDE / Math.max(w, h));
    w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
    const srcCanvas = canvasFrom(bitmap, w, h);
    bitmap.close(); bitmap = null;
    const input = srcCanvas.getContext('2d').getImageData(0, 0, w, h);

    progress('clean');
    const out = self.Pipeline.run(cv, input, settings || {});   // synchronous; deletes its own Mats

    progress('encode');
    const resultCanvas = canvasFrom(out.imageData, out.imageData.width, out.imageData.height);
    const t = Math.min(1, THUMB_SIDE / Math.max(w, h));
    const thumbCanvas = canvasFrom(srcCanvas, Math.max(1, Math.round(w * t)), Math.max(1, Math.round(h * t)));
    const [original, result, thumb] = await Promise.all([
      srcCanvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 }),
      resultCanvas.convertToBlob({ type: 'image/png' }),
      thumbCanvas.convertToBlob({ type: 'image/jpeg', quality: 0.82 }),
    ]);
    const meta = { width: out.imageData.width, height: out.imageData.height, corners: out.corners || null, usedFallback: !!out.usedFallback, ms: out.ms };
    self.postMessage({ type: 'result', id, original, result, thumb, meta });
  } catch (err) {
    // OpenCV C++ exceptions arrive as a bare pointer number; turn them into a readable message.
    let message = String(err && err.message || err);
    if (typeof err === 'number' && cv && cv.exceptionFromPtr) { try { message = cv.exceptionFromPtr(err).msg; } catch (_) {} }
    self.postMessage({ type: 'error', id, message });
  } finally {
    if (bitmap) { try { bitmap.close(); } catch (_) {} }
    if (DEBUG_HEAP && cv && cv.HEAPU8) self.postMessage({ type: 'heap', bytes: cv.HEAPU8.buffer.byteLength });
  }
}

self.onmessage = async (e) => {
  const m = e.data;
  if (m && m.type === 'scan') {
    await loading;
    if (cv) await handleScan(m);
    else { try { m.bitmap.close(); } catch (_) {} self.postMessage({ type: 'error', id: m.id, message: 'Vision engine is not loaded' }); }
  }
};
