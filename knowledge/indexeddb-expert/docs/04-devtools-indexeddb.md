# Chrome DevTools: view and delete IndexedDB data
Source: https://developer.chrome.com/docs/devtools/storage/indexeddb

- **View:** Application panel → expand **IndexedDB**. Entries show as `dbName - origin`; click a database to see its **origin and version**, click an object store to see key-value pairs (**Total entries**, **Key generator value** = next key). Click an index to sort by it.
- **Refresh:** "IndexedDB values in the Application panel do not update in real-time." Click **Refresh** on a store, or **Refresh database**.
- **Edit:** keys and values are not editable in the panel; run JavaScript from a **Snippet** instead.
- **Delete one entry:** select it → `Delete` key or **Delete Selected**.
- **Empty a store:** **Clear object store**.
- **Delete a database:** view it → **Delete database**.
- **Delete all IndexedDB storage:** open **Clear storage** → keep **IndexedDB** checked → **Clear site data**.

## For this project
Our DB is `sketch-to-clean` (stores `scans`, `settings`, `history`). After a schema change, check the version number shown here. If the app hangs on startup, the Help page sends users through "Delete database" or "Clear site data".
