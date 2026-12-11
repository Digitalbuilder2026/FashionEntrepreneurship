---
name: cv-pipeline-design
description: Classical CV pipeline for pencil sketches (blur, Canny, contours, homography, adaptive threshold), tuning ranges and failure modes.
user-invocable: false
---
Source: docs/01-opencv-functions-and-loading.md §1 and §3.
- Order: downscale (long side ~1000 px) → RGBA2GRAY → GaussianBlur 5×5 → Canny(75,200) → findContours(RETR_EXTERNAL, CHAIN_APPROX_SIMPLE) → largest contour with approxPolyDP(0.02·arcLength) = 4 points and ≥20% of area → order TL,TR,BR,BL → scale corners to full size → getPerspectiveTransform → warpPerspective → adaptiveThreshold(GAUSSIAN_C, BINARY, blockSize 25, C 10).
- No 4-point page → threshold the whole image, set `usedFallback: true`.
- Tunables (saved in settings): Canny 50–100/150–250; blockSize odd 15–41; C 5–15.
- Known failures: white paper on white table, cropped page, busy background, heavy shadow.
- Course groups: A = threshold, blur, Canny; B = contours, perspective.
