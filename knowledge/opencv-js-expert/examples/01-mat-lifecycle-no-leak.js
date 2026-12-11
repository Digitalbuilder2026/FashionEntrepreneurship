// GOOD: every Mat deleted in finally; heap stays flat over 50 "scans".
const loadCv = require('./_load');
loadCv().then((cv) => {
  function grayBlur(w, h) {
    const src = new cv.Mat(h, w, cv.CV_8UC4, new cv.Scalar(200, 180, 160, 255));
    const gray = new cv.Mat(), blur = new cv.Mat();
    try {
      cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);
      cv.GaussianBlur(gray, blur, new cv.Size(5, 5), 0);
      return blur.ucharAt(0, 0);            // copy a plain number out before deleting
    } finally { src.delete(); gray.delete(); blur.delete(); }
  }
  grayBlur(1000, 800);                       // warm-up may grow the heap once
  const before = cv.HEAPU8.buffer.byteLength;
  for (let i = 0; i < 50; i++) grayBlur(1000, 800);
  const after = cv.HEAPU8.buffer.byteLength;
  console.log('heap MB before/after:', before / 1048576, after / 1048576);
  if (after !== before) throw new Error('heap grew: leak?');
  console.log('PASS no leak over 50 runs');
});
