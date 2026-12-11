// GOOD: warp a tilted, unevenly lit page flat, then adaptiveThreshold -> black lines on white.
const loadCv = require('./_load');
loadCv().then((cv) => {
  const W = 800, H = 600, corners = [[150, 90], [640, 130], [610, 520], [120, 480]]; // TL,TR,BR,BL
  const outW = 500, outH = 400;
  const img = new cv.Mat(H, W, cv.CV_8UC1, new cv.Scalar(70));                // dark table
  const poly = cv.matFromArray(4, 1, cv.CV_32SC2, corners.flat()), pv = new cv.MatVector();
  const srcPts = cv.matFromArray(4, 1, cv.CV_32FC2, corners.flat());
  const dstPts = cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, outW - 1, 0, outW - 1, outH - 1, 0, outH - 1]);
  const flat = new cv.Mat(), clean = new cv.Mat();
  let M = null;
  try {
    pv.push_back(poly);
    cv.fillPoly(img, pv, new cv.Scalar(235));                                   // paper
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {                    // shadow: 235 -> 150 across
      const p = img.ucharPtr(y, x); if (p[0] === 235) p[0] = 235 - Math.round(85 * x / W);
    }
    cv.line(img, new cv.Point(250, 250), new cv.Point(500, 300), new cv.Scalar(40), 3); // a pencil stroke
    M = cv.getPerspectiveTransform(srcPts, dstPts);
    cv.warpPerspective(img, flat, M, new cv.Size(outW, outH), cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar());
    cv.adaptiveThreshold(flat, clean, 255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY, 25, 10);
    const total = clean.rows * clean.cols, white = cv.countNonZero(clean);
    console.log('size', clean.cols + 'x' + clean.rows, '| paper gray left/right before:',
      flat.ucharAt(200, 20), flat.ucharAt(200, 480), '| white % after:', (100 * white / total).toFixed(1));
    if (clean.cols !== outW || clean.rows !== outH) throw new Error('wrong size');
    if (white / total < 0.95) throw new Error('paper not white');
    if (white === total) throw new Error('pencil line lost');
    console.log('PASS flat page, white paper despite shadow, dark line kept');
  } finally { [img, poly, pv, srcPts, dstPts, flat, clean].forEach((m) => m.delete()); if (M) M.delete(); }
});
