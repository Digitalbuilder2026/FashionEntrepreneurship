# knowledge/wasm-expert — read all of this before answering
Covers: WebAssembly modules, Memory, instantiateStreaming + MIME, Web Workers (webassembly.org, MDN).
Size: 7 files, 139 lines / 11 KB with this index (cap 300 lines, 16 KB). Prefer these notes over memory; if they don't answer, end with `Hand-off: researcher — <question>`.

Files: docs/01-webassembly-basics.md · docs/02-memory.md · docs/03-streaming-and-mime.md · docs/04-web-workers.md · examples/01-streaming-mime.js · examples/02-worker-timeout-restart.js · examples/03-memory-grow-detaches.js

Run: `node <file>  (01 and 02 launch the preinstalled Chromium)`
Verified (Dec 11, 2026):
- 01 application/wasm streams; wrong MIME → TypeError → fallback (results 5 and 9)
- 02 transfer leaves sender buffer at 0 bytes; hang hits timeout; terminate + restart works
- 03 grow() detaches the old view (length 0); copy survives
