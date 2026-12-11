---
name: privacy-by-design
description: Privacy rules — photos never leave the device, no analytics, CSP connect-src 'self', plain privacy note.
user-invocable: false
---
- No uploads, no third-party scripts, fonts or analytics; everything self-hosted.
- CSP `connect-src 'self'` enforces that no image data is sent anywhere.
- Camera permission requested only on the Capture screen, with a sentence explaining why.
- Privacy note on Help: "Your photos stay on this device. Clearing site data deletes them."
