// GOOD: blur -> Canny -> findContours -> approxPolyDP finds a tilted page's 4 corners.
const loadCv = require('./_load');
loadCv().then((cv) => {
  const W = 800, H = 600, page = [[150, 90], [640, 130], [610, 520], [120, 480]]; // TL,TR,BR,BL
  const img = new cv.Mat(H, W, cv.CV_8UC1, new cv.Scalar(70));          // dark table
  const poly = cv.matFromArray(4, 1, cv.CV_32SC2, page.flat());
  const pv = new cv.MatVector(); pv.push_back(poly);
  cv.fillPoly(img, pv, new cv.Scalar(235));                               // white paper
  const blur = new cv.Mat(), edges = new cv.Mat(), contours = new cv.MatVector(), hier = new cv.Mat();
  let best = null;
  try {
    cv.GaussianBlur(img, blur, new cv.Size(5, 5), 0);
    cv.Canny(blur, edges, 75, 200);
    cv.findContours(edges, contours, hier, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
    let bestArea = 0;
    for (let i = 0; i < contours.size(); i++) {
      const c = contours.get(i), approx = new cv.Mat();
      try {
        const area = cv.contourArea(c);
        if (area < 0.2 * W * H || area <= bestArea) continue;
        cv.approxPolyDP(c, approx, 0.02 * cv.arcLength(c, true), true);
        if (approx.rows === 4) { best = Array.from(approx.data32S); bestArea = area; }
      } finally { c.delete(); approx.delete(); }
    }
  } finally { [img, poly, pv, blur, edges, contours, hier].forEach((m) => m.delete()); }
  if (!best) throw new Error('no page found');
  const pts = [0, 2, 4, 6].map((i) => [best[i], best[i + 1]]);
  const s = pts.map(([x, y]) => x + y), d = pts.map(([x, y]) => y - x);   // order TL,TR,BR,BL
  const ordered = [pts[s.indexOf(Math.min(...s))], pts[d.indexOf(Math.min(...d))], pts[s.indexOf(Math.max(...s))], pts[d.indexOf(Math.max(...d))]];
  const err = Math.max(...ordered.map(([x, y], i) => Math.hypot(x - page[i][0], y - page[i][1])));
  console.log('corners:', JSON.stringify(ordered), 'max error px:', err.toFixed(1));
  if (err > 6) throw new Error('corners off');
  console.log('PASS 4 corners found');
});
