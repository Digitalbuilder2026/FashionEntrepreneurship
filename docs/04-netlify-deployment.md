# 04 — Deploying on Netlify as a static site (opencv.js + WebAssembly)

The app is **pure static files**: HTML, CSS, JS, the worker, and the self-hosted opencv.js. There is no server, no functions and no build step. That fits the assignment rule that photos are never uploaded.

## 1. Folder layout (publish directory = repo root or `site/`)

```
index.html
how-it-works.html            ← required by the assignment (test set + failure cases)
scanner.worker.js            ← at the site root (relative importScripts paths resolve from here)
js/app.js  js/scanner-client.js  js/db.js  js/pipeline.js
vendor/opencv/4.12.0/opencv.js   ← version in the PATH, never overwrite in place
_headers                     ← Netlify custom headers (must be in the publish directory)
netlify.toml                 ← optional: publish dir, headers, no build command
```

`netlify.toml` (no build):

```toml
[build]
  publish = "."
  command = ""
```

## 2. The file-size question

- Measured: **opencv.js 4.12.0 single-file build is 10,872,779 bytes (about 10.4 MiB)**. Gzipped, it is about 3.5 MB on the wire. The wasm is embedded as base64 inside the JS, so there is **no separate `.wasm` file** by default.
- Netlify's docs warn: *"Files over 10 MB in size are not well-supported by our CDN and may fail to upload… causing your entire deploy to fail."* The file is just over that line.
- **In practice it works**: the course's reference scanner (https://cvfinal-doc-scanner.netlify.app/) self-hosts exactly this 4.12 file at `vendor/opencv/4.12.0/opencv.js`. Still, plan a fallback:
  1. **If a deploy fails on that file**, retry the deploy first (failures are intermittent). Use drag-and-drop or the Netlify CLI deploy if Git deploys keep failing.
  2. **Smaller custom build**: build OpenCV.js with only `core` + `imgproc` (see the "Build OpenCV.js" tutorial). That is far below 10 MB, and also faster to load.
  3. **Split build** (`SINGLE_FILE` off): `opencv.js` plus a separate `opencv_js.wasm`. Each file is smaller, and the wasm compiles while streaming, **but** then it must be served as `application/wasm` (below).
- Don't hot-link a third-party CDN copy in production. A version you don't control can change or disappear, and the assignment favours self-contained apps.

## 3. `_headers` (caching + MIME)

```text
# Long-lived, immutable: the version is in the path, so a new version = new URL
/vendor/opencv/*
  Cache-Control: public, max-age=31536000, immutable

# Only needed for a split (non-single-file) build
/*.wasm
  Content-Type: application/wasm
  Cache-Control: public, max-age=31536000, immutable

# App shell: always revalidate so a new deploy is picked up (Netlify's default, stated explicitly)
/*.html
  Cache-Control: public, max-age=0, must-revalidate
/scanner.worker.js
  Cache-Control: public, max-age=0, must-revalidate
/js/*
  Cache-Control: public, max-age=0, must-revalidate

# Security headers. The CSP needs 'wasm-unsafe-eval' AND 'unsafe-eval' (opencv.js embind uses new Function).
# Shipped config: see netlify.toml (headers live only there).
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(self)
#  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'; img-src 'self' blob: data:; worker-src 'self'; connect-src 'self'
```

Facts (Netlify docs):
- Headers go in a **`_headers` file in the publish directory** or in `[[headers]]` blocks in `netlify.toml`. Path wildcards (`*`) and placeholders are supported. Some headers are **ignored** if you set them (e.g. `Content-Encoding`, `Content-Length`): Netlify handles compression itself.
- Default for static assets: browser `Cache-Control: public, max-age=0, must-revalidate`, while Netlify's CDN caches for a year (`Netlify-CDN-Cache-Control: public, s-maxage=31536000, must-revalidate`). **Each deploy is atomic and invalidates the CDN cache**, so default settings never serve stale files after a deploy. The immutable rule above only saves repeat visitors the revalidation round-trip on the 11 MB file. That is safe *only* because the version lives in the path.
- `.wasm` files: check the response `Content-Type` in DevTools → Network after deploying. If it isn't `application/wasm`, the `_headers` rule fixes it. A wrong type makes `instantiateStreaming` throw `TypeError: Incorrect response MIME type`. Emscripten glue then usually falls back to slower `ArrayBuffer` instantiation, or fails.

## 4. Camera requirement

`getUserMedia` (webcam) only works in a **secure context**. Netlify serves HTTPS by default, so it works there. Locally, `http://localhost` also counts as secure. Use `<input type="file" accept="image/*" capture="environment">` as the phone-friendly alternative to a live camera.

## 5. Optional offline mode

A service worker can pre-cache `vendor/opencv/4.12.0/opencv.js` and the app shell with the Cache API, so the second visit works offline and loads instantly. If you add one, **version the cache name** and delete old caches in `activate`. A stale service worker is a classic "app is stuck on an old version" cause (see doc 05).

## 6. Deploy checklist

- [ ] `vendor/opencv/<version>/opencv.js` is committed (no build step fetches it). Check its size in the deploy log.
- [ ] `_headers` is in the publish directory. Verify `Cache-Control` (and `Content-Type` for wasm) in DevTools → Network on the live URL.
- [ ] The live URL is HTTPS; the camera permission prompt appears.
- [ ] First load on a throttled "Fast 4G" profile finishes within the 45 s load timeout.
- [ ] README links the live Netlify URL plus the "How it works" page (assignment requirement).

## Sources

- Netlify custom headers: https://docs.netlify.com/manage/routing/headers/
- Netlify caching overview: https://docs.netlify.com/build/caching/caching-overview/
- Netlify file-based configuration (`netlify.toml`): https://docs.netlify.com/build/configure-builds/file-based-configuration/
- Netlify build troubleshooting tips (10 MB file guidance): https://docs.netlify.com/build/configure-builds/troubleshooting-tips/
- MDN instantiateStreaming (MIME requirement): https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static
- Build OpenCV.js (custom module list): https://docs.opencv.org/4.13.0/d4/da1/tutorial_js_setup.html
- Reference deployment: https://cvfinal-doc-scanner.netlify.app/
