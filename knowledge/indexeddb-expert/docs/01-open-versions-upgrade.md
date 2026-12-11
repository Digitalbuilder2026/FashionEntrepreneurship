# Open, versions, onupgradeneeded, blocked
Source: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB

- `indexedDB.open(name, version)`. "The version of the database determines the database schema — the object stores in the database and their structure."
- New DB, or a higher version → `onupgradeneeded` fires; build the schema there. "onupgradeneeded is the only place where you can alter the structure of the database. In it, you can create and delete object stores and build and remove indices."
- "Version numbers are integers, so the values passed are subject to rounding — for example, values of 2.1 and 2.4 are both rounded to 2. Attempting to upgrade between numbers that round to the same integer will not fire an onupgradeneeded event."
- Upgrading while other tabs have the DB open: "all other open databases must explicitly acknowledge the request… (an onblocked event is fired until they are closed or reloaded)."
- Every connection should handle `db.onversionchange = () => { db.close(); /* ask user to reload */ }`.
- "You should also listen for VersionError errors" — an already-open older app version opening with an outdated version number.
- Same-origin: the store is tied to the origin that created it.

## Pattern (verified in examples/01 and 02)
Migrations as `if (e.oldVersion < N) { … }` blocks; never edit old blocks. Each release's upgrade code holds only the blocks up to its own version — running v2 blocks while opening v1 creates the index twice (`ConstraintError` → upgrade aborted). Caught while testing examples/01. Handle `onblocked` → "Close other tabs", `onversionchange` → `close()`.
