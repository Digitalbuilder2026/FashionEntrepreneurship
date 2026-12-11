// Vision pipeline: find the page, flatten it, clean it to black lines on white.
// Classic script. Pure: takes cv + ImageData-like {data,width,height}, returns plain data.
(function () {
  var DETECT_SIDE = 1000; // page search runs on a copy with this long side

  // Order 4 points TL, TR, BR, BL (sum / difference trick).
  function orderCorners(pts) {
    var s = pts.map(function (p) { return p.x + p.y; });
    var d = pts.map(function (p) { return p.y - p.x; });
    return [pts[s.indexOf(Math.min.apply(null, s))], pts[d.indexOf(Math.min.apply(null, d))],
      pts[s.indexOf(Math.max.apply(null, s))], pts[d.indexOf(Math.max.apply(null, d))]];
  }

  // Largest 4-point contour covering >= 20% of the (small) gray image, or null.
  function findPage(cv, gray) {
    var blur = new cv.Mat(), edges = new cv.Mat(), kernel = null;
    var contours = new cv.MatVector(), hier = new cv.Mat();
    var best = null, bestArea = 0;
    try {
      cv.GaussianBlur(gray, blur, new cv.Size(5, 5), 0);
      cv.Canny(blur, edges, 75, 200);
      kernel = cv.Mat.ones(3, 3, cv.CV_8U);
      cv.dilate(edges, edges, kernel); // close small gaps in the paper edge
      cv.findContours(edges, contours, hier, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);
      var minArea = 0.2 * gray.rows * gray.cols;
      for (var i = 0; i < contours.size(); i++) {
        var c = contours.get(i), approx = new cv.Mat();
        try {
          var area = cv.contourArea(c);
          if (area < minArea || area <= bestArea) continue;
          cv.approxPolyDP(c, approx, 0.02 * cv.arcLength(c, true), true);
          if (approx.rows === 4 && cv.isContourConvex(approx)) {
            var a = approx.data32S;
            best = [0, 2, 4, 6].map(function (k) { return { x: a[k], y: a[k + 1] }; });
            bestArea = area;
          }
        } finally { c.delete(); approx.delete(); }
      }
    } finally { blur.delete(); edges.delete(); if (kernel) kernel.delete(); contours.delete(); hier.delete(); }
    return best ? orderCorners(best) : null;
  }

  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function run(cv, imageData, settings) {
    var t0 = Date.now();
    var o = settings || {};
    var maxSide = Math.min(3000, o.maxSide || 1600), blockSize = Math.max(3, Math.round(o.blockSize || 25)), C = o.C == null ? 12 : o.C;
    if (blockSize % 2 === 0) blockSize += 1;
    if (imageData.width * imageData.height > 16e6) throw new Error('Image too large (' + imageData.width + 'x' + imageData.height + '); limit is 16 megapixels');
    var flatten = o.flatten !== false;
    var src = null, gray = null, small = null, flat = null, clean = null, rgba = null;
    var srcPts = null, dstPts = null, M = null;
    var corners = null, usedFallback = true;
    try {
      src = cv.matFromImageData(imageData);
      gray = new cv.Mat();
      cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
      src.delete(); src = null; // RGBA copy no longer needed
      var w = gray.cols, h = gray.rows;

      if (flatten) {
        var s = Math.min(1, DETECT_SIDE / Math.max(w, h));
        small = new cv.Mat();
        if (s < 1) cv.resize(gray, small, new cv.Size(Math.round(w * s), Math.round(h * s)), 0, 0, cv.INTER_AREA);
        else gray.copyTo(small);
        var found = findPage(cv, small);
        if (found) {
          corners = found.map(function (p) { return { x: p.x / s, y: p.y / s }; });
          usedFallback = false;
        }
      }

      flat = new cv.Mat();
      if (corners) {
        var tl = corners[0], tr = corners[1], br = corners[2], bl = corners[3];
        var outW = Math.max(dist(tl, tr), dist(bl, br)), outH = Math.max(dist(tl, bl), dist(tr, br));
        var k = Math.min(1, maxSide / Math.max(outW, outH));
        outW = Math.max(1, Math.round(outW * k)); outH = Math.max(1, Math.round(outH * k));
        srcPts = cv.matFromArray(4, 1, cv.CV_32FC2, [tl.x, tl.y, tr.x, tr.y, br.x, br.y, bl.x, bl.y]);
        dstPts = cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, outW - 1, 0, outW - 1, outH - 1, 0, outH - 1]);
        M = cv.getPerspectiveTransform(srcPts, dstPts);
        cv.warpPerspective(gray, flat, M, new cv.Size(outW, outH), cv.INTER_LINEAR, cv.BORDER_REPLICATE, new cv.Scalar());
      } else {
        var k2 = Math.min(1, maxSide / Math.max(w, h));
        if (k2 < 1) cv.resize(gray, flat, new cv.Size(Math.round(w * k2), Math.round(h * k2)), 0, 0, cv.INTER_AREA);
        else gray.copyTo(flat);
      }

      clean = new cv.Mat();
      cv.adaptiveThreshold(flat, clean, 255, cv.ADAPTIVE_THRESH_GAUSSIAN_C, cv.THRESH_BINARY, blockSize, C);
      rgba = new cv.Mat();
      cv.cvtColor(clean, rgba, cv.COLOR_GRAY2RGBA);
      var out = { data: new Uint8ClampedArray(rgba.data), width: rgba.cols, height: rgba.rows };
      if (typeof ImageData !== 'undefined') out = new ImageData(out.data, out.width, out.height);
      return { imageData: out, corners: corners, usedFallback: usedFallback, ms: Date.now() - t0 };
    } finally {
      [src, gray, small, flat, clean, rgba, srcPts, dstPts, M].forEach(function (m) { try { if (m) m.delete(); } catch (e) { /* keep deleting the rest */ } });
    }
  }

  var Pipeline = { run: run, findPage: findPage, orderCorners: orderCorners };
  if (typeof self !== 'undefined') self.Pipeline = Pipeline;
  if (typeof module !== 'undefined' && module.exports) module.exports = Pipeline;
})();
