# Q (from netlify-release): Does Netlify serve .wasm with the right MIME type, and does it matter?

**Answer.** It matters: `WebAssembly.instantiateStreaming()` rejects with a `TypeError` unless the response is `application/wasm`. Our build loads opencv.js with the wasm embedded, so today no `.wasm` file is fetched; if we ever ship a separate `.wasm`, set it explicitly in `_headers`:
```
/*.wasm
  Content-Type: application/wasm
```
**Sources.** MDN instantiateStreaming — https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static · Netlify custom headers — https://docs.netlify.com/manage/routing/headers/
**Checked locally.** knowledge/wasm-expert/examples/01-streaming-mime.js (wrong type → TypeError → fallback works).
**Not verified:** Netlify's default MIME table for .wasm (not documented on the headers page), hence the explicit rule.
