---
name: wasm-runtime
description: Emscripten/WebAssembly runtime for opencv.js — readiness, the 4.12 thenable hang, heap size, MIME and CSP.
user-invocable: false
---
Source: docs/01 §4 (loading) and docs/02 §1–2.
- Load in a classic worker: `importScripts('vendor/opencv/4.12.0/opencv.js')`, then `await cvReady()` using the `unthen` fix from docs/01 §4C. Never `await cv` directly.
- Heap starts at 128 MB and grows (never shrinks). Cap input long side at ~3000 px.
- Single-file build embeds wasm (no MIME issue). A split build needs `Content-Type: application/wasm`.
- A CSP needs `script-src 'self' 'wasm-unsafe-eval'`.
