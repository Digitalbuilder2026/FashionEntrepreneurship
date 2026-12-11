---
name: indexeddb-engineering
description: IndexedDB schema, migrations, transactions and Blob storage for scans, settings and history.
user-invocable: false
---
Source: docs/03-indexeddb-storage.md §1–3 (schema + db.js reference code).
- DB `sketch-to-clean` v1: `scans` (keyPath id, index createdAt), `settings` (out-of-line key), `history` (autoIncrement, indexes at, scanId).
- Migrations only in `onupgradeneeded`, as `if (oldVersion < N)` blocks; never edit old blocks.
- Handle `onblocked` ("close other tabs"), `onversionchange` → `db.close()`, `onclose`, `VersionError` ("reload").
- Prepare Blobs first, then open the transaction and issue all requests synchronously. Resolve on `complete`; reject on `error`/`abort`.
- Gallery reads thumbnails only (cursor on createdAt, 'prev').
