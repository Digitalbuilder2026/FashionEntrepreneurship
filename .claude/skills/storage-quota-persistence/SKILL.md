---
name: storage-quota-persistence
description: Browser storage limits, persistence, eviction and QuotaExceededError handling and messaging.
user-invocable: false
---
Source: docs/03 §4.
- Show usage with `navigator.storage.estimate()`; call `navigator.storage.persist()` after the first saved scan.
- Catch `QuotaExceededError` → offer "Delete old scans" / "Export & clear".
- Safari can wipe data after 7 days without a visit; private windows keep data only until they close. Warn users.
- About 3 MB per scan (original + clean + thumb).
