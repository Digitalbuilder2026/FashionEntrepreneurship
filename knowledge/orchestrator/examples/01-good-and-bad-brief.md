# A brief that works vs one that wastes tokens

## Bad (vague, no file, no check: the expert reads the whole repo)
> Make the page detection better, it sometimes fails.

## Good (≤10 lines)
```
Task T3b — page detection on low-contrast photos
Files you own: js/pipeline.js (findPage only). Don't touch scanner.worker.js.
Read first: knowledge/opencv-js-expert/, tests/fixtures/white-on-white.jpg
Do: if no 4-point contour is found, retry Canny with thresholds 30/90 before falling back to full frame.
Keep: every Mat deleted in finally (hard rule 2).
Done when: node tests/run-fixtures.js shows white-on-white.jpg cornersFound=true and no other fixture regresses.
Reply: ≤20 lines — what changed, the test line, any Hand-off.
```
