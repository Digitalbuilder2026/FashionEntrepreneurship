// GOOD: score an evaluation set into tests/results.json format and a one-line summary for the How it works page.
const expected = { 'sketch01.jpg': [[100, 80], [700, 90], [690, 560], [110, 550]], 'white-on-white.jpg': null };   // null = no page expected
const detected = { 'sketch01.jpg': { corners: [[104, 83], [697, 92], [688, 556], [112, 548]], usedFallback: false, ms: 412 },
                   'white-on-white.jpg': { corners: null, usedFallback: true, ms: 380 } };
const TOL = 15;
const rows = Object.entries(expected).map(([image, exp]) => {
  const d = detected[image];
  const err = exp && d.corners ? Math.max(...exp.map((p, i) => Math.hypot(p[0] - d.corners[i][0], p[1] - d.corners[i][1]))) : null;
  const pass = exp ? !!d.corners && err <= TOL : d.usedFallback === true;
  return { image, expected: exp ? 'page' : 'no page', cornersFound: !!d.corners, usedFallback: d.usedFallback,
           cornerErrorPx: err === null ? null : +err.toFixed(1), ms: d.ms, pass, note: pass ? '' : 'check lighting/background' };
});
const passed = rows.filter((r) => r.pass).length;
console.log(JSON.stringify(rows, null, 1));
console.log(`Summary: ${passed}/${rows.length} correct (${Math.round(100 * passed / rows.length)}%), median ${rows.map((r) => r.ms).sort((a, b) => a - b)[Math.floor(rows.length / 2)]} ms`);
if (passed !== 2 || rows[0].cornerErrorPx > TOL) throw new Error('scoring wrong');
console.log('PASS scoring and summary match the results.json contract');
