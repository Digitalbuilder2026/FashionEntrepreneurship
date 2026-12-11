# Q (from indexeddb-expert): Will Safari delete saved scans? Should we call navigator.storage.persist()?

**Answer.** Browsers may evict "best-effort" site data under storage pressure; MDN: "Safari proactively evicts data when cross-site tracking prevention is turned on. If an origin has no user interaction, such as click or tap, in the last seven days of browser use, its data created from script will be deleted." Persistent storage is skipped by storage-pressure eviction. `navigator.storage.persist()` asks to make storage persistent; the browser may say no. Call it after the user saves their first scan (a moment that shows intent), and show a hint to export important scans either way.
**Sources.** https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria · https://developer.mozilla.org/en-US/docs/Web/API/StorageManager
**Hand-off:** ux-designer-apple-hig — wording of the "export to keep" hint.
**Not verified:** whether a persist() grant also exempts a site from Safari's seven-day rule (MDN doesn't say) — so keep the export hint.
