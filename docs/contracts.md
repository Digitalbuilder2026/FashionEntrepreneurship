# Interfaces the experts build against (orchestrator owns this file)
Change only through the orchestrator. Vanilla JS, no build, no CDN, no uploads.

## js/pipeline.js — opencv-js-expert
Classic script. Defines `self.Pipeline` (and `module.exports` when `module` exists, for Node tests).
- `Pipeline.run(cv, imageData, settings) → { imageData, corners, usedFallback, ms }`
  - `settings = { maxSide: 1600, blockSize: 25, C: 12, flatten: true }`; all optional.
  - Finds the page (blur → Canny → contours → biggest 4-point approxPolyDP), warps it flat, cleans it with adaptive threshold → black lines on white.
  - No page found → `usedFallback: true`, clean the whole frame. `corners` = 4 `{x,y}` in input pixels, or null.
- Every Mat / MatVector / `contours.get(i)` deleted in `finally` (hard rule 2). No DOM, no `await`.

## scanner.worker.js + js/scanner-client.js — wasm-expert
Worker: classic; `importScripts('vendor/opencv/4.12.0/opencv.js', 'js/pipeline.js')`, then the `unthen` ready fix (docs/01 §4C). Messages exactly as docs/02 §3:
`ready`, `fatal{message}`, `scan{id,bitmap,settings}` (bitmap transferred), `progress{id,stage}`, `result{id,original,result,thumb,meta}`, `error{id,message}`.
`meta = { width, height, corners, usedFallback, ms }`. `original` JPEG 0.9, `result` PNG, `thumb` JPEG ≈360 px.
Client (ES module): `export function createScanner(opts) → { ready(): Promise, scan(bitmap, settings, onProgress): Promise<{original,result,thumb,meta}>, restart(), terminate() }`. Load timeout 45 s, job timeout 30 s → terminate + restart. Dev readout: `?debug=heap` makes the worker post `{type:'heap', bytes}` after each scan.

## js/db.js — indexeddb-expert
ES module. DB `sketch-to-clean`, version 1, store `scans` (keyPath `id`, autoIncrement, index `createdAt`).
Record: `{ id, name, createdAt (ms), original: Blob, result: Blob, thumb: Blob, meta }`.
`export`: `openDB({ onBlocked, onVersionChange })`, `addScan(rec) → id`, `listScans() → newest first (no full Blobs needed beyond thumb is fine)`, `getScan(id)`, `renameScan(id, name)`, `deleteScan(id)`, `resetAppData()` (closes the connection, deletes the DB, clears caches/localStorage, resolves even if blocked after a timeout with a clear message), `estimate()` → `{usage, quota}`.
Blobs are prepared before the transaction (hard rule 3). On `versionchange` close the connection and call `onVersionChange`.

## UI — orchestrator wires js/app.js; Wren writes flows + copy; Sable styles
Pages: `index.html` (app), `how-it-works.html`, `resources.html`. All share `css/app.css` (+ `design/tokens.css`).
App state lives on `<body data-state="…">`: `loading-cv` · `ready` · `working` · `done` · `error` · `fatal`.
Main regions (ids): `#toolbar` (glass nav: title, Library, How it works, Resources), `#capture` (Choose photo, Take photo, Try a sample), `#status` (aria-live), `#review` (before/after, name field, Save, Download PNG, Scan another), `#library` (grid of saved scans: thumb, name, date, Open/Delete), `#settings` (Reset app data).
Samples: `samples/sketch-1.jpg`, `samples/sketch-2.jpg` (opencv-js-expert generates them).
