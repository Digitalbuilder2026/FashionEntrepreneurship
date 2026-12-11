# Fashion Entrepreneurship: How to Build and Monetize Digital Tools with AI
## 15 student-buildable tool ideas (brainstorm v1, December 2026)

---

## 1. Ground rules (where these come from)

Every idea below is shaped to meet the **Computer Vision Final** rules so a fashion student can build it, demo it and pitch it:

| Requirement (from *Computer Vision Final*) | How each idea meets it |
|---|---|
| Solves a real problem for **one named person** | Each idea starts with a named fashion student or small-business persona and a cost you can count |
| **3+ CV techniques from 2+ groups** (A: image fundamentals, B: shapes/geometry/motion, C: deep learning) | Each idea lists its techniques with their lab numbers |
| Works on the **user's own photo / webcam** | All use phone photos, uploads or webcam |
| **"How it works" page** + 20-image test set | Each idea has an obvious test set (20 swatches, 20 sketches, 20 seams...) |
| **Runs in the browser, on Netlify, nothing uploaded** | OpenCV.js + MediaPipe + ONNX/TF.js, with IndexedDB for storage (*The Browser Is the Computer*) |
| **7-minute pitch** that starts with pain, then the change, demo, market, money, competition, ask (*The Art of the SaaS Pitch*) | Each idea names who pays and how, so slides 3, 7, 8 and 9 have real content |

### What the students study (so the tools fit their homework)
- **MDC Fashion Design A.S. and the Pattern Making & Construction CCC:** Patternmaking 1–3 (CTE 1743C/2745C/2749C), Clothing Construction 1–3 (CTE 2310C/2330C/2342C), Intro to Textile Science (CTE 1401), draping, CAD, illustration.
- **MDC Fashion Merchandising A.S.:** Fashion Illustration Technology (CTE 2732), Product Development (CTE 2301), Fashion Forecasting & Research (CTE 2610), Marketing in the Digital World (MAR 1720), Contemporary Retailing (CTE 2388), Global Merchandising (CTE 2836), Textile, Apparel & Retail Analysis (CTE 2800), Digital Fashion Portfolio (CTE 2111C), Entrepreneurial Leadership (ENT 2212).
- **Vogue College, *Vogue Fashion Business* (8 weeks online, £950):** ideation and design thinking, brand mission, audience and market research, business models, finance, pitching. It produces a business plan, **not a working product**.
- **Istituto Marangoni Miami, Fashion Business (one year):** production and retail operations, quality control, trend forecasting, brand creation, business models. There are 80+ partner luxury houses in the Design District.

**The gap this course fills:** all three schools teach students to *plan* a fashion business. None has them **build and ship a working digital product**. This course turns the business plan into a live app with a URL.

### How we stay clear of ModaGPT (Alberto Ravelo)
ModaGPT ("Measurement · Optimized · Design · AI") has four parts. We will **not** build any of them:

| ModaGPT owns | We stay out of it |
|---|---|
| **MODA·SCAN**: body measurements from photos or scans (SMPL-X, geodesic landmarks) | ❌ No tool here measures a body |
| **MODA·PATTERN**: patterns generated from body geometry, grading, dart and ease placement | ❌ No pattern drafting or grading |
| **MODA·DESIGN**: sketch or image → garment parts, fabric classification, notion list, bill of materials | ❌ No fabric behavior classification or BOM generation |
| **MODA·VALIDATE**: scanning the sewn garment on a mannequin, comparing prediction with reality | ❌ No garment scanning or fit prediction |

The 15 tools instead sit **before** ModaGPT (inspiration, color, sketches, swatches), **around** it (fittings, notions, quality control) and **after** it (photographing, labeling, marketing and selling the garment). Several of them (marked 🔗) produce clean data that ModaGPT could take in. That makes the course a feeder for his platform, and students who take it become future ModaGPT users.

> **Left out on purpose:** a "paper-pattern digitizer" (photograph a pattern piece on a mat and export an SVG/DXF). Students would love it, but it sits too close to MODA·PATTERN. Ask Alberto before using it.

---

## 2. The 15 ideas

Technique key: **A** = image fundamentals · **B** = shapes, geometry & motion · **C** = deep learning (lab numbers from the course menu).

---

### 1. SwatchVault: a fabric swatch library in your pocket 🔗
- **Named user & pain:** *Daniela, a first-year design student in Textile Science (CTE 1401).* She has 200 loose swatches in zip bags and has lost the store tags. Every project, she spends an hour re-finding fabrics and calls stores to re-check fiber content.
- **What it does:** Snap a swatch with its store tag. The app straightens the photo, pulls the main colors, reads the tag (fiber %, width, price, store) and prints a small QR sticker for the physical swatch. Scanning the sticker later opens the record.
- **CV techniques:** perspective alignment (B, Lab 11) · histograms & color segmentation for dominant colors (A, Lab 03) · OCR of the store tag (C, Lab 19) · QR generate/scan (B, Lab 21)
- **Test set:** 20 swatches with known tag text. Score is OCR field accuracy plus color match (ΔE).
- **ModaGPT link:** Swatch records (what the student owns, colors, labeled fiber content) export as JSON, ready for MODA·DESIGN to use when it specifies materials. We do **not** guess fabric behavior.
- **How it makes money:** Free for students. **$4/month Pro** (unlimited swatches, sharing). **B2B:** Miami fabric stores pay to put their swatch cards in the app ("scan to reorder").

### 2. Palette Pull: from mood board to color story
- **Named user & pain:** *Marcus, Forecasting & Research (CTE 2610).* He builds mood boards in Pinterest, then guesses color codes by eye in Illustrator. His color stories don't match his boards, and his instructor marks him down for it.
- **What it does:** Upload 5–10 inspiration photos. The app cuts out the people and background so only garment and object colors count, groups the colors into a 6–8 color story, and exports swatch files (ASE/PNG/CSS).
- **CV techniques:** person segmentation to isolate clothing (C, Lab 18) · color histograms/k-means palette (A, Lab 03) · image classification to auto-tag the scene, e.g. "beach", "street", "interior" (C, Lab 13)
- **Test set:** 20 mood boards with palettes set by hand. Score is the mean ΔE between app and human palettes.
- **How it makes money:** Sell **palette packs** on Etsy/Gumroad ("Miami Swim '28"). **$3/month** Illustrator export tier. Licensed to forecasting instructors as a classroom tool.

### 3. Sketch-to-Clean: turn sketchbook pages into portfolio-ready line art 🔗
- **Named user & pain:** *Aaliyah, Fashion Illustration Technology (CTE 2732) and Digital Fashion Portfolio (CTE 2111C).* She draws by hand, but her phone photos come out skewed, shadowed and gray. Re-tracing each one in Illustrator takes 45 minutes.
- **What it does:** Photograph a sketchbook page. The app finds the page, flattens it, removes shadows and paper texture, and outputs clean black line art (PNG, plus an SVG trace option).
- **CV techniques:** edge detection to find the page (A, Lab 08) · perspective alignment (B, Lab 11) · adaptive thresholding and denoising (A, Labs 01–02, 10) · contour extraction for SVG trace (B, Lab 05)
- **Test set:** 20 sketches with hand-cleaned reference versions. Score is pixel IoU.
- **ModaGPT link:** MODA·DESIGN reads intent "from a sketch". Clean line art is a better input, so this tool is the **on-ramp to ModaGPT**.
- **How it makes money:** Freemium web app. **$5/month** batch mode. Upsell "sketch-to-portfolio" templates. Sold to illustration programs.

### 4. StreetPulse: a trend-spotting counter for street forecasting
- **Named user & pain:** *Javier, Forecasting & Research (CTE 2610).* His trend report needs evidence. He stands on Lincoln Road with a clipboard tallying "how many people wore linen". It takes 3 hours, and his counts are guesses.
- **What it does:** Record a 2-minute clip of passers-by. The app detects and tracks each person once, blurs every face, reads the main color of their top and bottom, and builds a dated chart: "38% white/cream tops, 12% wore wide-leg".
- **CV techniques:** video frame-by-frame (B, Lab 04) · object detection of people (C, Lab 15) · object tracking so no one is counted twice (B, Lab 16) · face privacy blur (C, Lab 14) · color segmentation of garments (A, Lab 03)
- **Test set:** 20 clips counted by hand. Score is count error and color-category accuracy.
- **How it makes money:** Students sell **monthly neighborhood trend reports** (Wynwood, Brickell, Design District) to boutiques for $50–$150. Pro version for buyers.
- **Responsible use:** faces blurred on device before anything is saved. No identification.

### 5. ShopAudit: a comp-shopping assistant for merchandisers
- **Named user & pain:** *Sofia, Contemporary Retailing (CTE 2388) and Retail Analysis (CTE 2800).* For comp-shopping assignments she walks into a store, writes prices in her notes app and estimates how many units are on each rack. Her data is incomplete and hard to compare.
- **What it does:** Photograph a rack or wall. The app reads price tags, counts garments per rail, finds the rails and shelves, and summarizes the color mix on the floor. It builds a comparison table across stores.
- **CV techniques:** OCR of price tags (C, Lab 19) · object detection to count garments (C, Lab 15) · Hough lines to find rails and shelves (B, Lab 09) · color segmentation for floor color story (A, Lab 03)
- **Test set:** 20 rack photos with known counts and prices.
- **How it makes money:** **Comp-shopping as a service** for small brands ($200/report). Sells to merchandising programs. Natural fit for Marangoni's Design District partners.

### 6. Fit Journal: a toile and fitting session logger 🔗
- **Named user & pain:** *Camila, Clothing Construction 2 (CTE 2330C).* She does three fittings per garment and takes random phone photos at random angles. Two weeks later she can't tell what changed between toile 1 and toile 3, or why.
- **What it does:** At each fitting, the app guides the model (or dress form) into the **same pose** as last time, takes front/side/back photos, lines them up with the previous fitting and shows a before/after slider. Fit notes ("let out side seam 1 cm") are pinned to the image. Faces can be blurred.
- **CV techniques:** human pose estimation for pose matching (C, Lab 17) · feature matching/alignment to overlay fittings (B, Lab 11) · ArUco markers pinned to the dress form as fixed reference points (B, Lab 12) · face blur (C, Lab 14)
- **Test set:** 20 fitting pairs. Score is alignment error after matching.
- **ModaGPT link:** ModaGPT's **Tiered Trust Framework** says bust/underbust need "Verify with Toile" and the neck needs "Always Physical". Fit Journal is the tool that **records those physical checks**, a structured fitting history that could feed MODA·VALIDATE. It does **not** measure the body.
- **How it makes money:** **$9/month** for bridal shops, alteration tailors and custom dressmakers, who run many fittings per client.

### 7. StitchCheck: seam and stitch quality control
- **Named user & pain:** *Luis, Clothing Construction 1 (CTE 2310C), who also sews samples for a Hialeah factory.* His instructor rejects seams for wavy topstitching and uneven stitch length. In the factory, one bad batch costs a day of rework.
- **What it does:** Close-up photo of a seam next to a printed marker. The app measures how straight the seam is, counts stitches per inch and flags likely defects (puckering, skipped stitch, uneven spacing).
- **CV techniques:** edge detection + Hough lines for seam straightness (A Lab 08, B Lab 09) · contours to count stitches (B, Lab 05) · ArUco marker for real-world scale (B, Lab 12) · DNN defect classifier (C, Lab 13)
- **Test set:** 20 seams with stitches counted by hand and defect labels.
- **How it makes money:** Florida ranks **4th in U.S. apparel manufacturing** (MDC, citing BLS). Sell **$29/month** quality-control seats to small Miami factories and sampling studios. Free for classrooms.

### 8. NotionCount: a studio inventory for buttons, zippers and thread 🔗
- **Named user & pain:** *Valentina, Product Development (CTE 2301).* She finds out at 11 PM before a deadline that she has 5 of the 8 matching buttons she needs. She buys duplicates of what she already owns and runs out of what she doesn't.
- **What it does:** Pour notions onto a tray and photograph them. The app counts buttons and snaps, groups thread spools by color and scans trim barcodes. It keeps a running inventory and checks it against a project's notion list.
- **CV techniques:** contours for counting and size (B, Lab 05) · color segmentation for thread and buttons (A, Lab 03) · barcode/QR scanning (B, Lab 21) · object detection for mixed trays (C, Lab 15)
- **Test set:** 20 tray photos with known counts. Score is count error.
- **ModaGPT link:** MODA·DESIGN **generates** a notion list. NotionCount **checks the student's shelf** against it ("you have 6 of 8"). One writes the list, the other fills it.
- **How it makes money:** Freemium for makers. Etsy and small-brand sellers pay **$6/month** for inventory alerts. Affiliate links to restock.

### 9. FlatLay Pro: e-commerce photos of student-made garments
- **Named user & pain:** *Bianca, Marketing in the Digital World (MAR 1720), who sells her pieces on Depop.* Her listings are shot on a messy bed in yellow light. Buyers scroll past, and she has sold 2 of 15 pieces.
- **What it does:** Photograph a garment flat or on a hanger. The app removes the background, straightens and centers it, fixes white balance and upscales it to marketplace size. It saves consistent shots for every listing.
- **CV techniques:** segmentation/background removal (C, Lab 18) · white balance/pixel arithmetic (A, Lab 01) · alignment/auto-crop (B, Lab 11) · super resolution (C, Lab 20)
- **Test set:** 20 garments with hand-made masks. Score is mask IoU.
- **How it makes money:** **$7/month** for resellers. On-device, so it's cheaper to run than cloud competitors. **Competition:** general background-removal apps. Our edge is garment-specific presets and marketplace sizes, with photos never leaving the phone.

### 10. Runway Recap: show video to lookbook, automatically
- **Named user & pain:** *The MFI student show team.* After the end-of-year show, someone spends a weekend scrubbing through 40 minutes of video to grab one sharp frame per look for the lookbook and for each designer's portfolio.
- **What it does:** Upload the runway video. The app watches each model walk, catches the moment they pose at the end of the runway, picks the sharpest frame, crops it and builds a look-by-look lookbook with designer names. It can blur audience faces.
- **CV techniques:** video frame-by-frame (B, Lab 04) · pose estimation to detect the end-of-runway pose (C, Lab 17) · sharpness scoring via Laplacian/edges (A, Lab 08) · object tracking per model (B, Lab 16) · face blur for audience (C, Lab 14)
- **Test set:** 20 looks with the best frame picked by hand.
- **How it makes money:** Sold per event to student shows, **Miami Swim Week** side events, boutique trunk shows and event photographers ($99–$299/event).

### 11. LabelSmart: care labels and digital product passport QR 🔗
- **Named user & pain:** *Andrés, Global Merchandising (CTE 2836), launching a 20-piece capsule.* He doesn't know the correct care symbols. He has also heard EU buyers will want a **Digital Product Passport** (QR with materials and origin) on textiles, and has no idea how to make one.
- **What it does:** Photograph existing care labels to read and check them, or build new ones: pick care instructions, generate a printable label with the right symbols and a QR code linking to a simple product page (materials, origin, care).
- **CV techniques:** OCR of label text (C, Lab 19) · care-symbol classification (C, Lab 13) · thresholding to clean the label photo (A, Lab 02) · QR generation and scanning (B, Lab 21)
- **Test set:** 20 real care labels. Score is symbol and text accuracy.
- **ModaGPT link:** ModaGPT produces a bill of materials. LabelSmart turns the materials list into the **consumer-facing label and QR**, the last step in the same pipeline.
- **How it makes money:** **$1 per SKU** label pack or **$12/month** for small brands. White-label for local manufacturers.

### 12. Repeat Studio: from a hand-painted motif to a sellable textile print
- **Named user & pain:** *Isabella, who paints tropical motifs in gouache.* She wants to sell prints on print-on-demand fabric sites. Turning a painting into a clean, seamless, high-res repeat in Photoshop takes her a full day per print.
- **What it does:** Photograph the painting. The app removes paper texture and noise, cuts the colors down to a printable set, checks and fixes the seams so the tile repeats cleanly, and upscales it to print resolution. It previews the repeat on a garment shape.
- **CV techniques:** denoising/restoration (A, Lab 10) · color quantization/segmentation (A, Lab 03) · feature matching to check tile seams (B, Lab 11) · super resolution to print scale (C, Lab 20)
- **Test set:** 20 motifs. Score is seam error at tile edges.
- **How it makes money:** Students earn **directly** by selling prints on print-on-demand fabric and wallpaper marketplaces. The tool itself sells as **$8/month** to surface designers.

### 13. AR Lookbook Card: a portfolio card that comes alive
- **Named user & pain:** *Gabriel, Digital Fashion Portfolio (CTE 2111C) and Entrepreneurial Leadership (ENT 2212).* At networking events he hands out business cards that end up in the trash. Nobody visits his portfolio site.
- **What it does:** A printed card with a marker. Point a phone at it and the student's runway clip or garment spin plays **on the card**, with the model cut out from the background. A QR on the back opens the portfolio.
- **CV techniques:** ArUco marker AR (B, Lab 12) · feature matching for image targets (B, Lab 11) · person segmentation to cut the model out of the runway clip (C, Lab 18) · QR (B, Lab 21)
- **Test set:** 20 photos of the card at different angles and lighting. Score is detection rate and how well the overlay lines up.
- **How it makes money:** **$15 setup + $3/month** per designer. Brands use the same tech for hangtags at trunk shows ("scan the tag, see it on the runway").

### 14. Drape Reel: draping time-lapse for portfolio and social media
- **Named user & pain:** *Natalia, in draping class.* Her process is beautiful, but her phone videos are shaky, an hour long and show a cluttered studio. She never posts them, even though process content is what grows a designer's following.
- **What it does:** Prop the phone and drape. The app samples frames, steadies the shot, removes or replaces the cluttered background, drops blurry frames and exports a 30-second vertical time-lapse sized for social media.
- **CV techniques:** video frame-by-frame (B, Lab 04) · alignment/stabilization (B, Lab 11) · person segmentation for background replacement (C, Lab 18) · blur detection to drop bad frames (A, Lab 08)
- **Test set:** 20 clips with good and bad frames labeled by hand.
- **How it makes money:** **$5/month** for creators. Students grow an audience, which becomes the marketing channel for their own brand (MAR 1720 tie-in).

### 15. ThriftFlip: an upcycling yield and repair planner
- **Named user & pain:** *Diego, Intro to Environmental Science (EVR 1001) and Product Development, who upcycles thrift finds.* He buys a $6 jacket, gets home, finds a stain and two holes, and realizes there isn't enough clean fabric for the bag he planned.
- **What it does:** Photograph a thrifted garment laid flat next to a printed marker. The app spots stains and holes, previews what a repair or patch would look like, names the garment type and estimates how much **usable flat fabric** there is (in cm², not body measurements) for the upcycled product.
- **CV techniques:** thresholding & masks for stain and hole detection (A, Labs 01–02) · inpainting to preview repair (A, Lab 10) · contours + ArUco scale for usable-area estimate (B, Labs 05 & 12) · garment classification (C, Lab 13)
- **Test set:** 20 garments with stains marked by hand and measured usable area.
- **ModaGPT link:** shares ModaGPT's **sustainability mission** (cutting the ~30% overproduction waste) from the reuse side.
- **How it makes money:** **$4/month** for upcyclers and resellers. B2B for thrift stores sorting donations into "resell" or "upcycle".

---

## 3. Quick comparison

| # | Tool | Main course tie | Groups | ModaGPT role | Who pays |
|---|---|---|---|---|---|
| 1 | SwatchVault | Textile Science | A·B·C | 🔗 feeds DESIGN | Students, fabric stores |
| 2 | Palette Pull | Forecasting | A·C | Upstream | Students, palette buyers |
| 3 | Sketch-to-Clean | Illustration, Portfolio | A·B | 🔗 feeds DESIGN | Students, illustrators |
| 4 | StreetPulse | Forecasting | A·B·C | Upstream | Boutiques (reports) |
| 5 | ShopAudit | Retailing, Retail Analysis | A·B·C | Downstream | Brands (comp-shop) |
| 6 | Fit Journal | Construction 1–3 | B·C | 🔗 records Tier 2/3 checks | Bridal, tailors |
| 7 | StitchCheck | Construction | A·B·C | Around | Factories |
| 8 | NotionCount | Product Development | A·B·C | 🔗 checks DESIGN notion list | Makers, Etsy sellers |
| 9 | FlatLay Pro | Digital Marketing | A·B·C | Downstream | Resellers |
| 10 | Runway Recap | Portfolio Collection | A·B·C | Downstream | Shows, photographers |
| 11 | LabelSmart | Global Merchandising | A·B·C | 🔗 BOM → label | Small brands |
| 12 | Repeat Studio | Textiles, Illustration | A·B·C | Upstream | Surface designers |
| 13 | AR Lookbook Card | Portfolio, Entrepreneurship | B·C | Downstream | Designers, brands |
| 14 | Drape Reel | Draping, Digital Marketing | A·B·C | Around | Creators |
| 15 | ThriftFlip | Env. Science, Product Dev. | A·B·C | Shared sustainability goal | Upcyclers, thrift stores |

## 4. Suggestions for the pitch
- **Best live-demo candidates** (fast, visual, work on a webcam during a Zoom call): **#3 Sketch-to-Clean**, **#1 SwatchVault**, **#9 FlatLay Pro**.
- **Best story for a school buyer:** #6 Fit Journal plus #3 Sketch-to-Clean. They fit directly into required MDC construction and illustration courses and plug into ModaGPT, so you can pitch it as a partnership.
- **Best "students make money" story:** #12 Repeat Studio and #4 StreetPulse. Students earn from the output (prints, reports) even before selling the software.
- **Price anchor for the course:** Vogue's 8-week *Fashion Business* online course costs **£950** and ends with a business plan. This course ends with a **live product and a URL**.

## Sources
- *Computer Vision Final* (assignment brief: technique menu, rubric, pitch structure)
- *The Browser Is the Computer — CAI 2840 Masterclass* (OpenCV.js, WebAssembly, IndexedDB, local-only architecture)
- *The Art of the SaaS Pitch: From Vision to Victory* (pain first, transformation, unit economics, specialist positioning)
- *Fashion Design.pdf* (MDC Pattern Making & Construction CCC, code 64002) and *Fashion Merchandising.pdf* (MDC A.S., code 22020)
- ModaGPT, https://modagpt.com/ (retrieved Dec 11, 2026)
- Miami Fashion Institute, https://www.mdc.edu/fashion/ and https://www.mdc.edu/fashiondesign/ (retrieved Dec 11, 2026)
- Vogue College of Fashion, *Vogue Fashion Business*, https://www.voguecollege.com/courses/vogue-fashion-business/ (retrieved Dec 11, 2026)
- Istituto Marangoni Miami, *One-Year Vocational Program in Fashion Business*, https://www.istitutomarangonimiami.edu/vocational-programs/one-year-vocational-program-in-fashion-business/ (retrieved Dec 11, 2026)
- Market scan of 2026 AI tech-pack tools (clothink, AI Tech Packs, Raspberry AI, Fermat, Tchpack). These confirm that AI tech-pack/BOM generation is a crowded space, so this course avoids it.
