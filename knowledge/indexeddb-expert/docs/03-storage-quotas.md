# Storage quotas, persistence, eviction
Source: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria

- Data is **best-effort** by default: kept while under quota and while the user doesn't delete it; may be evicted under storage pressure. Request persistence with `navigator.storage.persist()`.
- Chrome/Edge (Chromium): an origin can store up to **60% of total disk** (persistent and best-effort).
- Firefox best-effort: the smaller of **10% of disk** or **10 GiB** (group limit per site).
- WebKit (Safari) browser apps: about **60% of total disk** per origin.
- Over the limit: browsers throw **`QuotaExceededError`** — handle with `try…catch` / transaction `onerror`.
- `navigator.storage.estimate()` → `{ usage, quota }`.
- Private browsing: different quotas; data "usually deleted when the private browsing mode ends."
- Eviction removes an origin's data as a whole (least recently used first). Safari also proactively deletes script-written data after 7 days without user interaction when tracking prevention is on.
