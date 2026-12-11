// Runnable: lint UI strings against HIG Writing rules. Use on the app's strings before shipping.
// Run: node 03-copy-lint.js
const rules = [
  [/\bwe\b|\bwe're\b|\bour\b/i, 'avoid "we" (HIG Writing)'],
  [/\b(oops|uh-oh|whoops)\b/i, 'no "oops"-style interjections'],
  [/click here/i, 'use descriptive link text'],
  [/\bclick\b/i, 'say "tap" or "select" on touch devices'],
  [/\binvalid\b/i, 'no robotic errors: say how to fix it'],
  [/\b(error|exception|indexeddb|wasm|cv\.mat)\b/i, 'no technical jargon in UI text'],
  [/\byour\b/i, 'use possessive pronouns sparingly'],
];
function lint(strings) {
  return Object.entries(strings).flatMap(([key, text]) => rules.filter(([re]) => re.test(text)).map(([, why]) => `${key}: "${text}" -> ${why}`));
}
const bad = { 'err.edges': "Oops! We couldn't detect your document.", 'err.quota': 'Error: QuotaExceededError', 'link.help': 'Click here to learn more' };
const good = { 'err.edges': "Couldn't find the page edges. Try a darker background, or drag the corners.",
               'err.quota': 'Not enough space to save. Delete old scans or export them.', 'link.help': 'How to photograph a sketch',
               'empty.gallery': 'No scans yet.', 'btn.save': 'Save scan' };
const badHits = lint(bad), goodHits = lint(good);
console.log(badHits.join('\n'));
if (badHits.length < 5 || goodHits.length) throw new Error('lint rules wrong: ' + goodHits.join('; '));
console.log(`PASS bad copy flagged (${badHits.length} issues); good copy clean`);
