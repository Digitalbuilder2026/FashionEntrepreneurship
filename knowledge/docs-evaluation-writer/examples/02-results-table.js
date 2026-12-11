// Runnable: turn tests/results.json rows into the How it works results table + summary. Numbers only from QA data.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function resultsHtml(rows) {
  const ok = rows.filter((r) => r.pass).length, pct = Math.round(100 * ok / rows.length);
  const body = rows.map((r) => `<tr><td>${esc(r.image)}</td><td>${r.expected}</td><td>${r.cornersFound ? 'yes' : 'no'}</td>` +
    `<td>${r.usedFallback ? 'yes' : 'no'}</td><td>${r.ms}</td><td>${r.pass ? 'pass' : 'fail'}</td><td>${esc(r.note || '')}</td></tr>`).join('\n');
  return { summary: `${ok} of ${rows.length} images correct (${pct}%).`,
           html: `<table><caption>Results on ${rows.length} test images</caption>\n<thead><tr><th scope="col">Image</th><th scope="col">Expected</th>` +
                 `<th scope="col">Page found</th><th scope="col">Fallback</th><th scope="col">Time (ms)</th><th scope="col">Result</th><th scope="col">Why</th></tr></thead>\n<tbody>\n${body}\n</tbody></table>` };
}
const sample = [
  { image: 'sketch01.jpg', expected: 'page', cornersFound: true, usedFallback: false, ms: 412, pass: true, note: '' },
  { image: 'white-on-white.jpg', expected: 'page', cornersFound: false, usedFallback: true, ms: 380, pass: false, note: 'white paper on a white table: no edge to find' },
];
const out = resultsHtml(sample); console.log(out.summary); console.log(out.html.split('\n').slice(0, 3).join('\n'), '…');
if (out.summary !== '1 of 2 images correct (50%).' || !out.html.includes('<caption>') || !out.html.includes('scope="col"')) throw new Error('bad table');
console.log('PASS summary from data; accessible table (caption + header scopes); failure reason shown');
