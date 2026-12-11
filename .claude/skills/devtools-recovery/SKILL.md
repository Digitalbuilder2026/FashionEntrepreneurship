---
name: devtools-recovery
description: Debugging and recovery in Chrome DevTools — IndexedDB view, Clear site data, Network checks, Console errors.
user-invocable: false
---
Source: docs/05-hangs-and-devtools-recovery.md (causes table §1, user steps §2).
- Application → IndexedDB → sketch-to-clean: refresh view, delete entries, Delete database.
- Application → Storage → Clear site data (keep IndexedDB, Cache storage, service workers checked).
- Network: opencv.js status 200 and ~11 MB; check `Content-Type` and `Cache-Control`.
- Console errors to recognise: QuotaExceededError, VersionError, TransactionInactiveError, "Incorrect response MIME type", "Cannot enlarge memory".
- Storage → simulate custom quota to reproduce quota errors.
