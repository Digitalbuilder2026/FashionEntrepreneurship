// Loads opencv.js 4.12 in Node the same way our worker does (the "unthen" fix).
// Usage: node <example>.js [path/to/opencv.js]   (default: vendor/opencv/4.12.0/opencv.js)
const path = require('path');
const unthen = (m) => { if (m && typeof m.then === 'function') { try { delete m.then; } catch (_) {} if (typeof m.then === 'function') m.then = undefined; } return m; };
module.exports = async function loadCv() {
  const file = process.argv[2] || path.join(__dirname, '../../../vendor/opencv/4.12.0/opencv.js');
  let c = require(path.resolve(file));
  if (c instanceof Promise) c = await c.then((m) => ({ m: unthen(m) })).then((b) => b.m);
  else if (c && typeof c.then === 'function') c = await new Promise((r) => c.then((m) => r({ m: unthen(m) }))).then((b) => b.m);
  if (!c.Mat) await new Promise((r) => { c.onRuntimeInitialized = r; });
  return c;
};
