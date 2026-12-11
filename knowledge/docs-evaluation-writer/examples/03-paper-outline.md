# Paper outline (good example — 2 pages, 11 pt, 1-inch margins)
Page one header: names · "Sketch-to-Clean" · Netlify URL · GitHub URL.

1. **The problem** (~120 words) — Open with one real person: a first-year design student who photographs a pencil sketch at an angle under a desk lamp and spends 20+ minutes cleaning it in a phone editor before each portfolio upload. Say what they do now and what that costs (time, uneven results).
2. **What the app does** (~100 words) — Photo → page found and straightened → lines cleaned → adjust → saved on the device → export. Nothing is uploaded.
3. **The computer vision behind it** (~250 words) — Canny edges (Lab 08) → contours + approxPolyDP to find four corners (Lab 05) → perspective warp (Lab 11) → adaptive threshold (Labs 01–02). Why adaptive over a global threshold: lamp light makes one side of the page darker. One before/after pair, under ¼ page.
4. **How well it works** (~200 words) — 20 invented/own photos, each with a known right answer (page corners marked by hand). Report the real count, e.g. "N of 20", median time. Two failures with causes: white paper on a white table (no edge); heavy shadow across the page (threshold eats faint lines).
5. **Limits and responsible use** (~120 words) — Not for photos of people; faint pencil can vanish; never trust it for measurements; everything stays on the device, and clearing site data deletes scans.
6. **How I built it** (~150 words) — Who did what; Claude Code agent team with experts per file; what was asked of it; one thing fixed by hand (name it honestly).
References — OpenCV docs, MDN, Netlify docs, any dataset.

Rule: every number comes from tests/results.json. Leave a visible TODO rather than invent one.
