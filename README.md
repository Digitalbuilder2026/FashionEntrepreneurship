# Sketch-to-Clean

Turn a phone photo of a fashion sketch into clean, flattened black-on-white line art. It runs in your browser with OpenCV.js; photos never leave your device.

**Who it is for:** fashion students and designers who photograph sketchbook pages for portfolios.

- Live site: https://sketchtocleanver2.netlify.app/
- [How it works](how-it-works.html) · [Resources](resources.html) · [Project docs](docs/README.md)

## Techniques and where they live

| Technique | What it does | Course group | File |
|---|---|---|---|
| Gaussian blur + Canny edges | Smooths the photo, then finds edges | A | [js/pipeline.js](js/pipeline.js) |
| Contours + approxPolyDP | Finds the 4-corner page outline | B | [js/pipeline.js](js/pipeline.js) |
| Perspective warp | Straightens the page into a rectangle | B | [js/pipeline.js](js/pipeline.js) |
| Adaptive threshold | Black lines on white paper | A | [js/pipeline.js](js/pipeline.js) |
| Web Worker | Runs OpenCV off the main thread | - | [scanner.worker.js](scanner.worker.js), [js/scanner-client.js](js/scanner-client.js) |
| IndexedDB | Saves the library on this device | - | [js/db.js](js/db.js) |

## Themes
Pick a look from the **Theme** menu in the toolbar: Default, Atelier, Runway Noir, Tech Pack, Moodboard or Editorial. The choice is remembered on this device (Reset app data returns to Default). Themes are pure CSS in `css/themes.css` (system fonts, no images); `js/theme.js` applies the saved theme before the page draws. Test: `node tests/themes.js`.

## Languages
The app screen is available in English (default), Español, Italiano, Français, Português and Русский. On a first visit it opens in the browser's language if it is one of these, otherwise English; a choice from the **Language** menu is remembered on this device. Strings live in `i18n/<lang>.json` (one small file per language, loaded only when chosen) and `js/i18n.js` applies them. The How it works and Resources pages are in English (their menus are translated). Translations were AI-written: have a native speaker review them before a public demo. Test: `node tests/i18n.js`.

## Privacy

No uploads, no accounts, no tracking. Photos are processed and stored only in your browser. **Reset app data** on the main page deletes everything.

## Run locally

```
node tests/serve-netlify.js 8888     # like Netlify: builds dist/ and applies the production headers
python3 -m http.server 8888          # plain static server, no headers
```

Open http://localhost:8888.

## Deploy to Netlify

1. Push the repo to GitHub, then in Netlify choose Add new site, Import an existing project, and pick the repo.
2. Leave the build settings to `netlify.toml`: its build command copies only the app files into `dist/`, and Netlify publishes `dist/`. Planning files (`docs/`, `knowledge/`, `.claude/`, `deliverables/`, `tests/`) stay in the repo and are not on the live site.
3. Pushes that change only those planning files (or README/CLAUDE.md) skip the deploy, via the `ignore` rule in `netlify.toml`. Any app change deploys as usual.
4. Manual alternative: run the build command from `netlify.toml`, then drag the `dist/` folder onto Netlify's manual deploy page.

## Notes

- `vendor/opencv/4.12.0/opencv.js` is about 10.9 MB, just over Netlify's 10 MB guidance. It works in practice. Fallback: a smaller custom OpenCV.js build.
- The Content-Security-Policy needs `'unsafe-eval'` because opencv.js (embind) uses `new Function`.
- The `.wasm` Content-Type header is future-proofing: it only matters if opencv.js is split into a separate `.wasm` file.
- The images in `samples/` are SYNTHETIC (made by `tests/fixtures/make-samples.js`), not real sketchbook photos.
- Test results will be reported on the How it works page after the evaluation task.
