// node tests/fixtures/check-pipeline.js : runs the pipeline on both samples and checks corners, whiteness, heap.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const loadCv = require('../../knowledge/opencv-js-expert/examples/_load.js');
const Pipeline = require('../../js/pipeline.js');
const ROOT = path.resolve(__dirname, '../..');
const truth = JSON.parse(fs.readFileSync(path.join(__dirname, 'samples.json'), 'utf8'));

function decode(file) { // JPEG -> RGBA via Pillow (dev only)
  const buf = execFileSync('python3', ['-I', '-c',
    'import sys;from PIL import Image;sys.stdout.buffer.write(Image.open(sys.argv[1]).convert("RGBA").tobytes())', file], { maxBuffer: 1 << 28 });
  return new Uint8ClampedArray(buf);
}

loadCv().then((cv) => {
  let ok = true;
  for (const [name, t] of Object.entries(truth)) {
    const img = { data: decode(path.join(ROOT, 'samples', name)), width: t.width, height: t.height };
    const r = Pipeline.run(cv, img);
    let err = Infinity;
    if (r.corners) err = Math.max(...r.corners.map((c, i) => Math.hypot(c.x - t.corners[i].x, c.y - t.corners[i].y)));
    const d = r.imageData.data; let white = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] === 255) white++;
    const pct = 100 * white / (d.length / 4);
    const pass = !r.usedFallback && err <= 15 && pct >= 90;
    ok = ok && pass;
    console.log(name, `usedFallback:${r.usedFallback}`, `maxCornerErr:${err.toFixed(1)}px`, `white:${pct.toFixed(1)}%`,
      `out:${r.imageData.width}x${r.imageData.height}`, `${r.ms}ms`, pass ? 'PASS' : 'FAIL');
    if (process.env.SAVE) fs.writeFileSync(`/tmp/${name}.out.rgba`, Buffer.from(d));
  }
  const img = { data: decode(path.join(ROOT, 'samples', Object.keys(truth)[1])), width: 1200, height: 900 };
  Pipeline.run(cv, img);
  const before = cv.HEAPU8.buffer.byteLength;
  for (let i = 0; i < 20; i++) Pipeline.run(cv, img);
  const after = cv.HEAPU8.buffer.byteLength;
  const heapOk = after === before; ok = ok && heapOk;
  console.log(`heap MB before/after 20 runs: ${before / 1048576} / ${after / 1048576}`, heapOk ? 'PASS' : 'FAIL');
  console.log(ok ? 'ALL PASS' : 'FAILED'); process.exit(ok ? 0 : 1);
});
