---
name: camera-image-input
description: Camera and photo input — getUserMedia, file capture, EXIF orientation, downscaling large phone photos.
user-invocable: false
---
- Two inputs: `<input type="file" accept="image/*" capture="environment">` (works everywhere) and live `getUserMedia({video:{facingMode:'environment'}})` (HTTPS or localhost only).
- Decode with `createImageBitmap(file, { imageOrientation: 'from-image' })` so phone EXIF rotation is applied.
- Downscale before sending to the worker if the long side is over 3000 px.
- Stop camera tracks when leaving the Capture screen.
- Photos never leave the device: no upload, no fetch with image data.
