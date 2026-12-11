// GOOD to know: Memory.grow() detaches old views. Same thing happens to a stored mat.data when the OpenCV heap grows.
const mem = new WebAssembly.Memory({ initial: 1, maximum: 10 });   // 1 page = 64 KiB
const view = new Uint8Array(mem.buffer); view[0] = 42;
console.log('pages=1 bytes', mem.buffer.byteLength, 'view length', view.length);
mem.grow(2);
console.log('after grow(2): bytes', mem.buffer.byteLength, '| old view length', view.length, '| fresh view[0]', new Uint8Array(mem.buffer)[0]);
if (mem.buffer.byteLength !== 3 * 65536 || view.length !== 0 || new Uint8Array(mem.buffer)[0] !== 42) throw new Error('unexpected');
const copy = new Uint8Array(new Uint8Array(mem.buffer, 0, 4));    // a real copy survives later growth
mem.grow(1); console.log('copy survives grow:', copy[0], copy.length);
if (copy[0] !== 42) throw new Error('copy lost');
console.log('PASS grow detaches old views; data kept; copies are safe');
