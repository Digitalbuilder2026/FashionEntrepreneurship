---
name: web-worker-messaging
description: Worker architecture and message protocol between the UI and scanner.worker.js (transfer, timeouts, restart).
user-invocable: false
---
Source: docs/02 §3 (protocol table and client code).
- Messages: ready, fatal, scan{id,bitmap,settings}, progress{id,stage}, result{id,original,result,thumb,meta}, error{id,message}.
- Transfer the ImageBitmap: `postMessage(msg, [bitmap])`. Close bitmaps when done.
- Load timeout 45 s; job timeout 30 s → `worker.terminate()` + new worker; reject pending jobs.
- `onerror`: call `preventDefault()` and surface the message.
- Encode in the worker with `OffscreenCanvas.convertToBlob` (PNG result, JPEG 0.9 original, JPEG 0.82 thumb ~360 px).
