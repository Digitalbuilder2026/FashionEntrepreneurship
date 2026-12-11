---
name: liquid-glass-web
description: Apple Liquid Glass-style visuals translated to CSS for the web — glass navigation layer over a clean content layer.
user-invocable: false
---
Source: Apple HIG Materials (developer.apple.com/design/human-interface-guidelines/materials).
- Glass only on the navigation layer (toolbar, tab bar, sheets). Never on the content layer (sketch canvas, gallery).
- Use glass sparingly; add a dimming layer when contrast behind it is low.
- CSS: translucent fill + `backdrop-filter: blur(20px) saturate(180%)` (and `-webkit-` prefix), 1 px light inner border, soft shadow, capsule radii. Tokens live in design/tokens.css.
- Solid fallbacks: `@supports not (backdrop-filter: blur(1px))`, `prefers-contrast: more`, `prefers-reduced-transparency` where supported, plus a settings toggle.
- Fonts: `-apple-system, BlinkMacSystemFont, system-ui, sans-serif`. Do not ship SF Pro, SF Symbols or Apple logos (licences limit them to Apple platforms). Use an open icon set.
- Keep `backdrop-filter` off anything that redraws every frame.
