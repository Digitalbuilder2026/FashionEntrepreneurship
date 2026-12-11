---
name: netlify-static-hosting
description: Netlify static deploy — netlify.toml, _headers caching/MIME/CSP, the 10 MB file guidance, live checks.
user-invocable: false
---
Source: docs/04-netlify-deployment.md (layout §1, size §2, _headers §3, checklist §6).
- No build: `[build] publish = "." command = ""`.
- opencv.js lives at vendor/opencv/4.12.0/ (version in the path) with `Cache-Control: public, max-age=31536000, immutable`. HTML, JS and the worker: `max-age=0, must-revalidate`.
- The file is ~10.9 MB vs Netlify's 10 MB guidance: if a deploy fails on it, retry; fallback is a smaller custom imgproc-only build.
- Verify live: `curl -sI <url>/vendor/opencv/4.12.0/opencv.js | grep -i -E 'cache-control|content-type'`.
- Deploy only when the brief says so.
