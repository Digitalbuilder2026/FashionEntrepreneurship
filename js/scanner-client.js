// Main-thread wrapper around scanner.worker.js (protocol: docs/contracts.md). No cv.* here.
export function createScanner({ url, loadTimeout = 45000, jobTimeout = 30000, onHeap } = {}) {
  if (!url) {
    url = new URL('../scanner.worker.js', import.meta.url).href;
    if (new URLSearchParams(location.search).get('debug') === 'heap') url += '?debug=heap';
  }
  let worker, ready, loadTimer, queue = Promise.resolve(), nextId = 1;
  const pending = new Map();

  function start() {
    const w = worker = new Worker(url);                 // classic worker
    ready = new Promise((resolve, reject) => {
      loadTimer = setTimeout(() => { reject(new Error('The vision engine took too long to load. Check your connection and retry.')); w.terminate(); }, loadTimeout);
      w.onmessage = (e) => {
        if (w !== worker) return;
        const m = e.data;
        if (m.type === 'ready') { clearTimeout(loadTimer); resolve(); return; }
        if (m.type === 'fatal') { clearTimeout(loadTimer); reject(new Error(m.message)); return; }
        if (m.type === 'heap') { window.__scannerHeap = m.bytes; if (onHeap) onHeap(m.bytes); return; }
        const job = pending.get(m.id); if (!job) return;
        if (m.type === 'progress') { if (job.onProgress) job.onProgress(m.stage); return; }
        clearTimeout(job.timer); pending.delete(m.id);
        if (m.type === 'result') job.resolve({ original: m.original, result: m.result, thumb: m.thumb, meta: m.meta });
        else job.reject(new Error(m.message));
      };
      w.onerror = (ev) => {
        ev.preventDefault();
        const msg = ev.message || 'The scanner crashed';
        clearTimeout(loadTimer); reject(new Error(msg)); failPending(msg);
      };
    });
    ready.catch(() => {});                                // callers get the rejection; avoid unhandled noise
  }
  function failPending(reason) {
    for (const j of pending.values()) { clearTimeout(j.timer); j.reject(new Error(reason)); }
    pending.clear();
  }
  function restart(reason = 'Scanner restarted') {
    clearTimeout(loadTimer);
    if (worker) worker.terminate();                       // kills the thread and frees its Wasm heap
    failPending(reason);
    start();
  }
  function runJob(bitmap, settings, onProgress) {
    return ready.then(() => new Promise((resolve, reject) => {
      const id = nextId++;
      const timer = setTimeout(() => restart('Scan timed out. The engine was restarted; try a smaller photo.'), jobTimeout);
      pending.set(id, { resolve, reject, onProgress, timer });
      worker.postMessage({ type: 'scan', id, bitmap, settings }, [bitmap]);   // transfer, not copy
    }));
  }
  function scan(bitmap, settings, onProgress) {
    const p = queue.then(() => runJob(bitmap, settings, onProgress));   // one job at a time: timeout covers only its own run
    queue = p.catch(() => {});
    return p;
  }
  start();
  return { ready: () => ready, scan, restart: () => restart(), terminate() { clearTimeout(loadTimer); worker.terminate(); failPending('Scanner terminated'); } };
}
