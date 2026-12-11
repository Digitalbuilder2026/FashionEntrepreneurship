# Perspective warp (and resize)
Source: https://docs.opencv.org/4.13.0/dd/d52/tutorial_js_geometric_transformations.html

- Perspective needs a 3×3 matrix; "Straight lines will remain straight." Needs 4 input points and 4 output points, "3 of them should not be collinear."
- `cv.getPerspectiveTransform(src, dst)` — quadrangle vertices in source and destination (we pass `cv.matFromArray(4, 1, cv.CV_32FC2, [...])`).
- `cv.warpPerspective(src, dst, M, dsize, flags = cv.INTER_LINEAR, borderMode = cv.BORDER_CONSTANT, borderValue = new cv.Scalar())` — M is 3×3 `CV_64FC1`; dst has size dsize and src's type. `WARP_INVERSE_MAP` flag means M maps dst→src.
- `cv.resize(src, dst, dsize, fx = 0, fy = 0, interpolation = cv.INTER_LINEAR)` — "Preferable interpolation methods are cv.INTER_AREA for shrinking and cv.INTER_CUBIC (slow) & cv.INTER_LINEAR for zooming." Either dsize or both fx and fy must be non-zero.

## Our use
Corner order must match: TL, TR, BR, BL in both arrays. Output width = max(top, bottom edge), height = max(left, right edge). Detect on a downscaled copy, then scale corners back before warping the full image. Delete src/dst point Mats and M.
