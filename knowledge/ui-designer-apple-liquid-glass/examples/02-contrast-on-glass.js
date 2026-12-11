// GOOD: check WCAG contrast of toolbar text against the WORST background that can sit behind the glass.
const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const over = (fg, alpha, bg) => fg.map((c, i) => Math.round(c * alpha + bg[i] * (1 - alpha)));   // glass tint over content
const text = [29, 29, 31], glass = [255, 255, 255], accent = [10, 95, 216], white = [255, 255, 255];
const worstBehind = [[0, 0, 0], [255, 255, 255], [120, 120, 120], [70, 70, 70]];              // dark table, white paper, grays
const results = worstBehind.map((bg) => ratio(text, over(glass, 0.55, bg)));
const worst = Math.min(...results);
console.log('label on glass, worst case:', worst.toFixed(2), '| white on accent button:', ratio(white, accent).toFixed(2));
const fixed = Math.min(...worstBehind.map((bg) => ratio(text, over(glass, 0.75, bg))));
console.log('with 0.75 glass (more margin):', fixed.toFixed(2));
if (worst < 4.5 || ratio(white, accent) < 4.5) throw new Error('contrast fails: raise glass opacity or add a dimming layer');
console.log('PASS 0.55 white glass keeps >= 4.5:1 even over black (small margin); accent button passes 4.5:1');
