# Netlify caching defaults, atomic deploys, file size
Sources: https://docs.netlify.com/build/caching/caching-overview/ · https://docs.netlify.com/build/configure-builds/troubleshooting-tips/ · https://docs.netlify.com/build/configure-builds/file-based-configuration/

- Defaults for static assets when you set nothing:
  `Cache-Control: public, max-age=0, must-revalidate` (browser) and `Netlify-CDN-Cache-Control: public, s-maxage=31536000, must-revalidate` (Netlify edge).
- Static assets are cached on Netlify's edge and "automatically invalidated whenever a deploy changes the content"; "all new deploys invalidate the cache" (atomic deploys). So defaults never serve stale files after a deploy.
- Our override: `vendor/opencv/4.12.0/*` → `public, max-age=31536000, immutable`. Safe only because the version is in the path.
- Troubleshooting tips: files over 10 MB "are not well-supported by our CDN and may fail to upload… causing your entire deploy to fail." Our opencv.js is 10,872,779 bytes; the course's reference app deploys this exact file fine. If a deploy fails on it: retry once, then report (fallback: smaller custom build).
- No build step for us: `[build] publish = "."` and `command = ""` in `netlify.toml`.
