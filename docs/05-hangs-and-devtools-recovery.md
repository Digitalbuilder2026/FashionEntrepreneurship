# 05 — Why the app can hang, and how a user fixes it in Chrome DevTools

## 1. Causes, symptoms and in-app safeguards

| # | Cause | What the user sees | Safeguard the agents must build |
|---|-------|--------------------|----------------------------------|
| 1 | **opencv.js never finishes loading** (slow network, blocked file, wrong path) | "Loading vision engine…" forever | 45 s load timeout → error and **Retry** button (`scanner.restart()`) |
| 2 | **Thenable infinite loop** (`await cv` on the 4.12 build) | Same as 1, but the CPU spins | The `unthen` fix in doc 01 §4C |
| 3 | **Stuck or crashed worker** (huge image, infinite loop, Wasm `abort()`) | Spinner never ends after "Scan" | Per-job 30 s timeout → `worker.terminate()` + new worker; `onerror` handler |
| 4 | **Wasm out of memory / Mat leak** | Works for a few scans, then fails or freezes; tab "Aw, Snap!" | Delete every Mat (doc 02); downscale inputs; terminating the worker frees its heap |
| 5 | **Blocked IndexedDB upgrade**: another tab has the old version open and doesn't close it | New version stuck at startup; gallery empty | `onblocked` → "Close other tabs"; every tab handles `onversionchange` with `db.close()` |
| 6 | **VersionError**: an old cached build opens a DB a newer build already upgraded | Startup error | Catch it → "Please reload"; avoid long-lived caching of app JS (doc 04) |
| 7 | **Transaction misuse** (await inside a transaction → `TransactionInactiveError`; unhandled error aborts) | Scans silently don't save | Follow doc 03 §3; surface `tx.onerror`/`onabort` |
| 8 | **Quota full** (`QuotaExceededError`) or **evicted data** (Safari 7-day rule, private mode) | Save fails / gallery suddenly empty | Show `estimate()`, request `persist()`, offer export |
| 9 | **Corrupt or half-migrated data** from a buggy dev build | Errors reading records | In-app "Reset app data" button (`deleteDatabase` + restart) |
| 10 | **Stale service worker** serving old files (if offline mode is added) | Fixes don't show up after deploy | Versioned caches; `skipWaiting` + "New version, reload" prompt |

Note that `deleteDatabase` itself can be **blocked** while another tab holds a connection. The DB is deleted once every connection closes.

## 2. User fix-it guide (Chrome DevTools) — copy into the app's Help page

**Step 0: easy things first.** Close **all other tabs** of the app, then reload. If there's a "Reset app data" button in Settings, try it (this deletes saved scans, so export first).

**Step 1: open DevTools on the app's tab.** Press `F12`, or `Ctrl+Shift+I` (Windows/Linux) / `Cmd+Option+I` (Mac).

**Step 2: look at the stored data.** Open the Command Menu (`Ctrl/Cmd+Shift+P`), type **Show Application**, press Enter. In the left sidebar, under **Storage → IndexedDB**, expand `sketch-to-clean`. You'll see its **origin and version**, and the stores `scans`, `settings`, `history`. Click a store to see entries.
- The view **doesn't update live**. Click **Refresh** (↻) at the top of the store view.
- To remove one bad entry: select it → **Delete selected** (✕).
- To empty a store: select the store → **Clear object store** (⊘).
- To remove the whole database: select `sketch-to-clean` → **Delete database**.

**Step 3: clear everything for the site (the strongest fix).** In the Application panel, choose **Storage** (sometimes labelled "Clear storage") in the sidebar:
- The pie chart shows how much the site uses (IndexedDB, Cache storage, service workers).
- Keep **IndexedDB**, **Cache storage** and **Unregister service workers** checked.
- Click **Clear site data**. (Faster shortcut: Command Menu → type "Clear site data".)
- Reload the page. The app starts fresh and re-downloads the vision engine.

**Step 4: if it still hangs.**
- Application → **Service workers** → **Unregister**, then reload with **Empty Cache and Hard Reload**: with DevTools open, right-click the reload button.
- **Console** tab: read the red error (e.g. `QuotaExceededError`, `VersionError`, `Incorrect response MIME type`, `Cannot enlarge memory`) and send a screenshot to support.
- **Network** tab: confirm `opencv.js` loaded (status 200, about 11 MB uncompressed).
- Check free disk space; the Storage view can also **simulate a custom storage quota** to test low-space behaviour.

**Tip for developers.** Storage view → "Simulate custom storage quota" reproduces `QuotaExceededError`. Console → `indexedDB.databases()` lists databases. In Sources → **Snippets** you can run scripts that edit IndexedDB values.

## 3. Assignment tie-in

The brief's own troubleshooting advice is "if the app hangs, clear IndexedDB in DevTools". The **failure-cases** section of "How it works" can show cause #3 or #4 (a huge photo) and the 4-point fallback (doc 01). Both are honest, reproducible failure modes.

## Sources

- Chrome DevTools: View and change IndexedDB data: https://developer.chrome.com/docs/devtools/storage/indexeddb
- Chrome DevTools Application panel overview: https://developer.chrome.com/docs/devtools/application
- Chrome DevTools Command Menu: https://developer.chrome.com/docs/devtools/command-menu
- MDN Using IndexedDB (blocked / versionchange / VersionError): https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
- MDN Worker.terminate: https://developer.mozilla.org/en-US/docs/Web/API/Worker/terminate
- MDN Storage quotas and eviction: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
