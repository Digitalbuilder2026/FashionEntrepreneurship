# Canny edge detection
Source: https://docs.opencv.org/4.13.0/d7/de1/tutorial_js_canny.html

- Multi-stage: 5×5 Gaussian noise reduction → Sobel gradients → non-maximum suppression ("thin edges") → hysteresis thresholding.
- Hysteresis: gradient > maxVal = sure edge; < minVal = discarded; in between = edge only if connected to a sure edge. "It is very important that we have to select minVal and maxVal accordingly."
- `cv.Canny(image, edges, threshold1, threshold2, apertureSize = 3, L2gradient = false)`
  - image: 8-bit input. edges: single-channel 8-bit, same size.
  - L2gradient true = more accurate sqrt(Gx²+Gy²); false = |Gx|+|Gy|.
- Our use: on a blurred gray copy, thresholds 75/200 to outline the paper against the table (tunable 50–100 / 150–250).
