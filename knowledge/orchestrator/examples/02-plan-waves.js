// Runnable: split a task list into waves. A wave holds ≤3 tasks whose files don't overlap and whose deps are done.
function planWaves(tasks, max = 3) {
  const done = new Set(), waves = [], left = [...tasks];
  while (left.length) {
    const wave = [], files = new Set();
    for (const t of [...left]) {
      if (wave.length === max) break;
      if (!t.deps.every((d) => done.has(d))) continue;
      if (t.files.some((f) => files.has(f))) continue;
      wave.push(t); t.files.forEach((f) => files.add(f)); left.splice(left.indexOf(t), 1);
    }
    if (!wave.length) throw new Error('cycle or missing dep: ' + left.map((t) => t.id));
    wave.forEach((t) => done.add(t.id)); waves.push(wave.map((t) => `${t.id}:${t.agent}`));
  }
  return waves;
}
const tasks = [
  { id: 'T2', agent: 'opencv-js-expert', files: ['js/pipeline.js'], deps: [] },
  { id: 'T3', agent: 'wasm-expert', files: ['scanner.worker.js', 'js/scanner-client.js'], deps: [] },
  { id: 'T4', agent: 'indexeddb-expert', files: ['js/db.js'], deps: [] },
  { id: 'T5', agent: 'ui-designer-apple-liquid-glass', files: ['css/app.css'], deps: [] },
  { id: 'T6', agent: 'qa-tester', files: ['tests/smoke.js'], deps: ['T2', 'T3', 'T4'] },
  { id: 'T7', agent: 'netlify-release', files: ['_headers', 'netlify.toml'], deps: ['T6'] },
];
const w = planWaves(tasks); w.forEach((x, i) => console.log(`wave ${i + 1}:`, x.join('  ')));
if (w[0].length !== 3 || !w[1].includes('T5:ui-designer-apple-liquid-glass') || w.at(-1)[0] !== 'T7:netlify-release') throw new Error('bad plan');
console.log('PASS ≤3 per wave, no shared files, deps respected');
