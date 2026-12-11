# HIG Materials: Liquid Glass and standard materials
Source: https://developer.apple.com/design/human-interface-guidelines/materials · Overview: https://developer.apple.com/documentation/technologyoverviews/liquid-glass

- "Liquid Glass forms a distinct functional layer for controls and navigation elements — like tab bars and sidebars — that floats above the content layer." Content can "scroll and peek through from beneath."
- **"Don't use Liquid Glass in the content layer."** Use standard materials for content-layer elements such as app backgrounds.
- **"Use Liquid Glass effects sparingly."** Overuse in custom controls distracts from content.
- Two variants, `regular` and `clear`. **"Only use clear Liquid Glass for components that appear over visually rich backgrounds."**
- Clear glass over bright content: "consider adding a dark dimming layer of 35% opacity."
- Standard materials: choose by semantic meaning, not by the colour they seem to give; "use vibrant colors on top of materials"; consider contrast and separation when combining with blur.

## Web translation for this app (verified in examples/01)
- Glass = toolbar, tab bar, sheets only. The sketch canvas and gallery sit on a plain opaque surface.
- `background: rgb(255 255 255 / .55); backdrop-filter: blur(20px) saturate(180%); -webkit-backdrop-filter: …;` + 1 px inner light border + soft shadow + capsule radius.
- Solid fallback when `backdrop-filter` is unsupported, or under `prefers-contrast: more` / `prefers-reduced-transparency: reduce` (support varies by browser) — plus an app setting.
- Fonts: `-apple-system, BlinkMacSystemFont, system-ui, sans-serif`. Don't ship SF Pro/SF Symbols files or Apple logos (licensed for Apple platforms only).
