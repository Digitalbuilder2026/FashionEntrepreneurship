// Generates samples/sketch-1.jpg and sketch-2.jpg (synthetic phone photos) + tests/fixtures/samples.json.
// Usage: node tests/fixtures/make-samples.js   (needs python3 + Pillow only to encode JPEG)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const loadCv = require('../../knowledge/opencv-js-expert/examples/_load.js');
const ROOT = path.resolve(__dirname, '../..');
const W = 1200, H = 900, PW = 840, PH = 1080; // photo size, flat paper size

// Tiny seeded RNG so the files are reproducible.
function rng(seed) { return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296; }

function drawSketch(cv, paper, dark) {
  const P = (x, y) => new cv.Point(x, y), L = (a, b, t) => cv.line(paper, P(...a), P(...b), dark, t || 3, cv.LINE_AA);
  const poly = (pts, t) => { for (let i = 0; i < pts.length - 1; i++) L(pts[i], pts[i + 1], t); };
  cv.ellipse(paper, P(420, 170), new cv.Size(48, 60), 0, 0, 360, dark, 3, cv.LINE_AA);   // head
  poly([[405, 228], [400, 275]]); poly([[435, 228], [440, 275]]);                         // neck
  poly([[330, 290], [400, 275], [440, 275], [520, 292]], 4);                              // shoulders
  poly([[330, 290], [350, 450], [372, 560], [310, 900], [270, 1000]], 4);                  // left side of dress
  poly([[520, 292], [490, 450], [468, 560], [560, 900], [600, 1000]], 4);                  // right side
  poly([[270, 1000], [345, 985], [430, 1005], [515, 985], [600, 1000]], 4);               // hem
  poly([[372, 560], [420, 575], [468, 560]], 3); poly([[350, 450], [420, 470], [490, 450]], 3); // waist
  poly([[330, 290], [250, 420], [235, 560]], 3); poly([[520, 292], [600, 420], [625, 560]], 3); // arms
  for (let i = 0; i < 6; i++) L([380 + i * 15, 580], [340 + i * 40, 980], 1);             // pleats
  cv.putText(paper, 'look 03', P(60, 90), cv.FONT_HERSHEY_SIMPLEX, 1.3, dark, 2, cv.LINE_AA);
}

function makeSample(cv, quad, shadow, seed) {
  const r = rng(seed), mats = [];
  const keep = (m) => (mats.push(m), m);
  try {
    const paper = keep(new cv.Mat(PH, PW, cv.CV_8UC3, new cv.Scalar(238, 236, 228)));
    drawSketch(cv, paper, new cv.Scalar(55, 55, 60));
    // table: dark brown with grain
    const table = keep(new cv.Mat(H, W, cv.CV_8UC3, new cv.Scalar(70, 88, 112)));
    for (let i = 0; i < table.data.length; i++) table.data[i] = Math.max(0, Math.min(255, table.data[i] + (r() - 0.5) * 22)); // wood-ish grain
    const src = keep(cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, PW - 1, 0, PW - 1, PH - 1, 0, PH - 1]));
    const dst = keep(cv.matFromArray(4, 1, cv.CV_32FC2, quad.flat()));
    const M = keep(cv.getPerspectiveTransform(src, dst));
    cv.warpPerspective(paper, table, M, new cv.Size(W, H), cv.INTER_LINEAR, cv.BORDER_TRANSPARENT, new cv.Scalar());
    // lighting: gentle vignette; optional strong lamp shadow band across the paper
    const out = keep(new cv.Mat(H, W, cv.CV_8UC4));
    cv.cvtColor(table, out, cv.COLOR_RGB2RGBA);
    const d = out.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let f = 1 - 0.18 * Math.hypot(x - W / 2, y - H / 2) / 750;
      if (shadow) f *= 1 - 0.5 / (1 + Math.exp(-(x + 0.35 * y - 700) / 90)); // soft diagonal shadow edge
      const i = 4 * (y * W + x);
      d[i] *= f; d[i + 1] *= f; d[i + 2] *= f;
    }
    return { data: Buffer.from(out.data) };
  } finally { mats.forEach((m) => m.delete()); }
}

loadCv().then((cv) => {
  const quads = [
    [[205, 70], [905, 110], [960, 840], [150, 800]],      // sample 1: even light
    [[270, 60], [1000, 150], [930, 850], [170, 770]],     // sample 2: lamp shadow
  ];
  const truth = {};
  quads.forEach((q, i) => {
    const name = `sketch-${i + 1}`, raw = `/tmp/${name}.rgba`;
    fs.writeFileSync(raw, makeSample(cv, q, i === 1, 7 + i).data);
    const out = path.join(ROOT, 'samples', name + '.jpg');
    execFileSync('python3', ['-I', '-c',
      'import sys;from PIL import Image;Image.frombytes("RGBA",(%d,%d),open(sys.argv[1],"rb").read()).convert("RGB").save(sys.argv[2],quality=80)'.replace('%d', W).replace('%d', H),
      raw, out]);
    truth[name + '.jpg'] = { width: W, height: H, corners: q.map(([x, y]) => ({ x, y })), shadow: i === 1 };
    console.log(name, fs.statSync(out).size, 'bytes');
  });
  fs.writeFileSync(path.join(__dirname, 'samples.json'), JSON.stringify(truth, null, 2) + '\n');
});
