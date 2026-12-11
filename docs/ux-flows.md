# Sketch-to-Clean UX flows (Wren)
Voice: plain, calm, sentence case, verbs first, no "we", no blame. `#status` is the single live region (role=status, aria-live=polite); every state below sets its text. Capture inputs and buttons = Take photo, Choose photo, Try a sample.

## Flow 1: scan, review, save
1. Capture. Purpose: get a photo in. Primary: Take photo (phone) / Choose photo. Also Try a sample.
2. Working. Stage text updates in `#status`: Reading the photo… / Finding the page… / Straightening the page… / Cleaning the lines… / Almost done…
3. Review. Purpose: check the result. Primary: Save scan. Controls: name field (default = file name), Save scan, Download PNG, Scan another. Before/after images with alt text.
4. Save. Button becomes "Saved" (disabled). Library gains a card. Focus stays on the button; `#status` announces "Saved."
5. Scan another hides Review, returns to ready, focus to Take photo.

## Flow 2: open from library
1. Library card: thumbnail (decorative), name, date, Open, Delete.
2. Open loads the full scan into Review with Save shown as "Saved" (disabled); state done. Focus moves to the Review heading (tabindex=-1).
3. Delete asks one confirm (text below). After delete focus goes to the next card's Open, or to Scan a sketch when empty.

## Flow 3: reset app data
1. Settings section "Trouble?" explains the effect first, then Reset app data (destructive style).
2. Confirm. Yes: scanner stops, data deleted, page reloads into loading-cv. Blocked by another tab: state error, text = blocked copy.

## States (body[data-state]); focus rule: only move focus on a user action, never steal it during loading
| State | User sees | Enabled | Focus | Status text (exact) |
|---|---|---|---|---|
| loading-cv | Capture shown at once, spinner, Library readable | Library, Delete, Reset, nav. Capture disabled (aria-busy) | none | Loading the vision engine… first visit only. |
| ready | Capture, no spinner | All capture controls | Take photo only after Scan another/Retry | Ready. Take or choose a photo of a sketch. |
| working | Spinner, stage text | Library, Reset. Capture disabled, Save disabled | none (status is announced) | Cleaning the sketch… then stage strings above |
| done | Review visible, scrolled into view (instant if reduced motion) | Save scan (unless opened from library), Download PNG, Scan another, capture | Review heading | Done. Check the result, then save it. |
| error | Message in `#status`, capture re-enabled, Review kept if present | Capture, Save (re-enabled after save failure) | none; message is announced | Couldn't clean that photo. Try one with the whole page in view. |
| fatal | Message plus Try again; capture disabled | Try again, Library, Reset | Try again | The scanner didn't start. Check your connection, then try again. |
| blocked (not a data-state; app.js uses error + this text) | Same as error | As error | none | Sketch-to-Clean is open in another tab. Close it to continue. |
Error variants (state error): timeout "That took too long. Try a smaller photo." · quota "Not enough space to save. Delete old scans, then try again." · save "Couldn't save. Try again." · other tab updated "Sketch-to-Clean was updated in another tab. Reload this page."

## Other strings (unchanged unless in the table)
Skip link "Skip to content" · nav "Library", "How it works", "Resources" · footer "Runs entirely in your browser with OpenCV.js. No uploads, no tracking." · captions "Before"/"After" · alt "Original photo"/"Cleaned line art" · label "Name" · card aria-labels "Open {name}", "Delete {name}" · Delete confirm "Delete “{name}”? This can't be undone." · Reset confirm "Reset app data? This deletes every saved scan on this device." · storage note "Using {x} MB of {y} GB available on this device." · default names "Untitled sketch", "Sample sketch 1/2".

## Copy changes
| Id / string | Current | New |
|---|---|---|
| COPY.loading-cv | Getting the scanner ready… | Loading the vision engine… first visit only. |
| index.html #status-text | Getting the scanner ready… | Loading the vision engine… first visit only. |
| COPY.ready | Ready. Take or choose a photo of your sketch. | Ready. Take or choose a photo of a sketch. |
| COPY.working | Cleaning your sketch… | Cleaning the sketch… |
| COPY.error | We couldn't clean that photo. Try another one with the whole page in view. | Couldn't clean that photo. Try one with the whole page in view. |
| COPY.blocked | Close other Sketch-to-Clean tabs to finish updating. | Sketch-to-Clean is open in another tab. Close it to continue. |
| versionchange text | A newer version of the app is open in another tab. Reload this page. | Sketch-to-Clean was updated in another tab. Reload this page. |
| quota text | Storage is full. Delete some scans, then try again. | Not enough space to save. Delete old scans, then try again. |
| #capture .lede | Photograph a sketchbook page. We find the page, straighten it and clean the lines — on this device. | Photograph a sketchbook page. It's straightened and cleaned on this device. |
| #review-title | Your clean line art | Clean line art |
| #save / save reset | Save to Library | Save scan |
| #review-note (fallback) | We couldn't find the page edges, so we cleaned the whole photo. For a straighter result, shoot on a darker surface. | Couldn't find the page edges, so the whole photo was used. Try a darker surface. (Add "Drag the corners to adjust." only once corner handles exist.) |
| #library-empty | Scans you save appear here. They stay on this device. | No scans yet. Scans you save stay on this device. Plus a button "Scan a sketch" linking to #capture. |
| library open failure | Your library couldn't be opened. Try Reset app data below. | Couldn't open the library. Try Reset app data below. |
| Saved announce | (none) | Add "Saved." to `#status` after save so screen readers hear it. |
