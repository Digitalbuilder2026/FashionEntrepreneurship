# Object stores, indexes, transactions
Source: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB

- `db.createObjectStore(name, { keyPath, autoIncrement })`. keyPath only → stores objects keyed by that property; autoIncrement → key generator; neither → you pass a key to `add/put`.
- Key generator "never decreases"; deleting or clearing records doesn't reset it (only an aborted transaction reverts it).
- `store.createIndex(name, keyPath, { unique })` — look records up by a property; `unique: true` enforces no duplicates.
- Transactions: `db.transaction(storeNames, "readonly" | "readwrite")`; the `versionchange` mode exists only during upgrades.
- Lifetime: a transaction stays active while it has pending requests; after you return to the event loop with none pending it auto-commits. Using it later gives `TRANSACTION_INACTIVE_ERR` (`TransactionInactiveError`).
- Transaction events: `error` (request errors bubble to it), `abort`, `complete`. An unhandled request error aborts the transaction and rolls it back.
- Combine dependent writes (e.g. clear + write) in **one** transaction so a crash can't leave a half state.
- "You should never tie database transactions to unload events" — they may never complete.
- Values are stored with the structured clone algorithm, so `Blob`s and `File`s are stored directly (verified in examples/01).
