# instantiateStreaming and the application/wasm MIME type
Source: https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static

- "Compiles and instantiates a WebAssembly module directly from a streamed underlying source. This is the most efficient, optimized way to load Wasm code."
- `WebAssembly.instantiateStreaming(source, importObject?, compileOptions?)` — source is a `Response` or a promise for one (e.g. `fetch("x.wasm")`). Resolves to `{ module, instance }`.
- Exceptions: wrong parameter types → `TypeError`; **"If the response has an incorrect MIME type (instead of application/wasm), the promise rejects with a TypeError"**; otherwise `CompileError`, `LinkError` (missing import) or `RuntimeError`.
- Note: ".wasm files should be returned with an application/wasm MIME type by the server."
- Note: "Webpages that have strict Content Security Policy (CSP) might block WebAssembly from compiling" → allow with `script-src 'wasm-unsafe-eval'`.

## For this project
- Our opencv.js 4.12 is a single-file build (wasm embedded as base64), so no `.wasm` request is made. If we ever switch to a split build, serve `.wasm` as `application/wasm` (Netlify `_headers`). Fallback when the type is wrong: `fetch → arrayBuffer() → WebAssembly.instantiate(bytes)` (slower, no streaming). Verified in examples/01.
