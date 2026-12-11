---
name: accessibility-wcag
description: Accessibility to WCAG 2.2 AA — contrast (also on glass), keyboard, screen readers, reduced motion and transparency.
user-invocable: false
---
- Text contrast ≥4.5:1 (≥3:1 for large text and UI parts), measured against the worst background behind glass.
- Every control reachable and usable by keyboard, with visible focus; touch targets ≥44×44 px.
- Labels on all buttons and inputs; `alt` for result images; progress announced via `aria-live="polite"`.
- Respect `prefers-reduced-motion`, `prefers-contrast`, and reduced transparency.
- Check: Lighthouse accessibility ≥95 and one keyboard-only pass through Capture → Review → Gallery.
