# HIG Accessibility (visual and motor parts the UI owns)
Source: https://developer.apple.com/design/human-interface-guidelines/accessibility

- "Strive to meet color contrast minimum standards." Apple's Accessibility Inspector uses WCAG AA: text up to 17 pt **4.5:1**; 18 pt+ **3:1**; bold text **3:1**. If not met by default, provide a higher-contrast scheme when Increase Contrast is on; check light and dark.
- "Prefer system-defined colors" — they adapt to Increase Contrast and dark mode.
- "Convey information with more than color alone."
- Control size: iOS/iPadOS default **44×44 pt**, minimum 28×28 pt. Spacing: about 12 pt padding around bezelled elements, about 24 pt around elements without a bezel.
- Fonts: thin weights need larger sizes for legibility.
- Reduce Motion: reduce "automatic and repetitive animations, including zooming, scaling, and peripheral motion."
- Prefer explicit dismissal over auto-dismissing views on a timer.

## Web mapping (verified in examples/02)
44 pt ≈ 44 CSS px. `@media (prefers-reduced-motion: reduce)` turns transitions off. Measure contrast of text on glass against the brightest content that can sit behind it.
