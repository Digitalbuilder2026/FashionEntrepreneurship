# Contours: find, measure, simplify
Sources: https://docs.opencv.org/4.13.0/d5/daa/tutorial_js_contours_begin.html · https://docs.opencv.org/4.13.0/dc/dcf/tutorial_js_contour_features.html

- "For better accuracy, use binary images. So before finding contours, apply threshold or canny edge detection."
- "Finding contours is like finding white object from black background." Object white, background black. Since 3.2 the source image is not modified.
- `cv.findContours(image, contours, hierarchy, mode, method, offset = new cv.Point(0, 0))` — image: 8-bit single channel (non-zero = 1); contours: `MatVector`; hierarchy: `Mat`.
- `CHAIN_APPROX_SIMPLE` "removes all redundant points and compresses the contour"; `CHAIN_APPROX_NONE` keeps all points.
- `cv.contourArea(contour, oriented = false)` — absolute area by default.
- `cv.arcLength(curve, closed)` — perimeter.
- `cv.approxPolyDP(curve, approxCurve, epsilon, closed)` — Douglas-Peucker; epsilon = max distance between curve and approximation.
- Also: `cv.convexHull(points, hull, clockwise=false, returnPoints=true)`, `cv.minAreaRect(points)`, `cv.boundingRect(points)`, `cv.isContourConvex(cnt)`.

## Our use
`RETR_EXTERNAL` + `CHAIN_APPROX_SIMPLE`; keep the largest contour whose approxPolyDP (epsilon 0.02·arcLength) has 4 points and ≥20% of image area. Each `contours.get(i)` is a new Mat → delete it. Approx points: `approx.data32S` = [x0,y0,x1,y1,…].
