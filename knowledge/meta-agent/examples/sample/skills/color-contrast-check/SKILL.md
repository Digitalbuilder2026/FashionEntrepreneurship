---
name: color-contrast-check
description: Compute WCAG contrast ratios for text and icons; use when auditing colors.
---
- Ratio = (L1 + 0.05) / (L2 + 0.05), L = relative luminance of the lighter / darker color.
- AA: 4.5:1 body text, 3:1 large text (≥18 pt or 14 pt bold) and UI icons.
- On glass, test against the worst background the glass can sit over.
- Report: file:line, the pair, the ratio to 2 decimals, PASS/FAIL.
