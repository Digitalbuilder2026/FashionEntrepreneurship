# WebAssembly: what it is and why it is fast
Sources: https://webassembly.org/ · https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts

- webassembly.org: "a binary instruction format for a stack-based virtual machine… a portable compilation target for programming languages."
- Fast: encoded in "a size- and load-time-efficient binary format"; "aims to execute at native speed." MDN: runs "at near-native speed."
- Safe: "a memory-safe, sandboxed execution environment"; on the web it "will enforce the same-origin and permissions security policies of the browser."
- MDN key concepts (1:1 with the JS API):
  - **Module** — Wasm binary compiled to machine code; stateless; can be shared via `postMessage()`.
  - **Memory** — "a growable buffer that contains the linear array of bytes."
  - **Table** — growable array of references (e.g. functions).
  - **Instance** — a Module plus its runtime state (Memories, Tables, imports).
- Emscripten compiles C/C++ to a Wasm module plus JavaScript "glue" code that loads and runs it. OpenCV.js is built this way; `cv.*` calls go through embind glue into compiled C++.
- Wasm cannot touch the DOM; JS moves data in and out.
