# knowledge/indexeddb-expert — read all of this before answering
Covers: open/versions/upgrade, stores/indexes/transactions, quotas, DevTools IndexedDB (MDN, Chrome DevTools).
Size: 8 files, 157 lines / 13 KB with this index (cap 300 lines, 16 KB). Prefer these notes over memory; if they don't answer, end with `Hand-off: researcher — <question>`.

Files: docs/01-open-versions-upgrade.md · docs/02-stores-indexes-transactions.md · docs/03-storage-quotas.md · docs/04-devtools-indexeddb.md · examples/01-schema-blob-index.js · examples/02-blocked-upgrade.js · examples/03-transaction-autocommit.js · examples/_serve.js

Run: `node <file>  (_serve.js serves a page and launches Chromium)`
Verified (Dec 11, 2026):
- 01 v1→v2 migration keeps data, Blobs read back, index newest-first. Caught a real bug: running v2 steps while opening v1 → ConstraintError
- 02 blocked fires while an old tab is open; onversionchange → close() unblocks
- 03 await inside a transaction → TransactionInactiveError; prepare-then-write commits
