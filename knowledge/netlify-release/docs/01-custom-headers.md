# Netlify custom headers
Source: https://docs.netlify.com/manage/routing/headers/

- Two ways: a plain-text **`_headers` file in the publish directory**, or `[[headers]]` tables in `netlify.toml` (`for = "/path"`, `[headers.values]`).
- `_headers` syntax: a URL path line, then indented `Name: value` lines. Lines starting with `#` are comments. Header names are case-insensitive.
- Paths: `*` wildcard anywhere in a segment; `:placeholder` only at the start of a segment; not both in one segment.
- Repeating a header name concatenates the values into one header (e.g. several `cache-control` lines → `max-age=0,no-cache,…`).
- Headers are global for all deploys (not per branch) unless you copy a context-specific file into place in the build command.
- Apply only to files Netlify serves itself (not proxies or functions).
- **Ignored if you set them:** `Accept-Ranges, Age, Allow, Alt-Svc, Connection, Content-Encoding, Content-Length, Content-Range, Date, Location, Server, Set-Cookie, Trailer, Transfer-Encoding, Upgrade`. (So compression is Netlify's job; check `content-encoding` in DevTools.)
