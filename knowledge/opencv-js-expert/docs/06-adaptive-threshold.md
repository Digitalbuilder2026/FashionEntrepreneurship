# Thresholding (adaptive)
Source: https://docs.opencv.org/4.13.0/d7/dd0/tutorial_js_thresholding.html

- Global: `cv.threshold(src, dst, thresh, maxval, type)`; types BINARY, BINARY_INV, TRUNC, TOZERO, OTSU, TRIANGLE (OTSU/TRIANGLE need single-channel input).
- Adaptive: a global value "may not be good in all the conditions where image has different lighting conditions in different areas"; adaptive computes a threshold per small region → "better results for images with varying illumination."
- `cv.adaptiveThreshold(src, dst, maxValue, adaptiveMethod, thresholdType, blockSize, C)`
  - src: 8-bit single channel. thresholdType: `THRESH_BINARY` or `THRESH_BINARY_INV` only.
  - adaptiveMethod: `ADAPTIVE_THRESH_MEAN_C` or `ADAPTIVE_THRESH_GAUSSIAN_C`.
  - blockSize: odd neighbourhood size (3, 5, 7…). C: subtracted from the (weighted) mean; normally positive.

## Our use
Gray warped page → `adaptiveThreshold(g, out, 255, GAUSSIAN_C, THRESH_BINARY, 25, 10)` gives black pencil lines on pure white even with shadows. Larger C = whiter paper, thinner lines. Tunable blockSize 15–41 (odd), C 5–15.
