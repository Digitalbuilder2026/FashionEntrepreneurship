# HIG Accessibility (interaction, cognition, content)
Source: https://developer.apple.com/design/human-interface-guidelines/accessibility

- Contrast (WCAG AA, used by Apple's Accessibility Inspector): text up to 17 pt **4.5:1**, 18 pt+ or bold **3:1**. Provide a higher-contrast scheme for Increase Contrast; check light and dark.
- "Convey information with more than color alone." Describe the interface for screen readers (VoiceOver).
- Controls: iOS default **44×44 pt**, minimum 28×28 pt; ~12 pt padding around bezelled controls, ~24 pt without a bezel.
- "Support simple gestures for common interactions" and **"Offer alternatives to gestures"** (e.g. a button as well as a swipe).
- "Let people use the keyboard alone to navigate and interact with your app."
- Cognitive: "Keep actions simple and intuitive"; **"Minimize use of time-boxed interface elements"** — prefer explicit dismissal.
- Reduce Motion: cut automatic/repetitive animation, zooming, scaling, peripheral motion.
- Label elements so Voice Control can target them.

## For this app
Corner handles must also be movable with arrow keys and have a "Reset corners" button. Toasts (e.g. "Saved") stay until dismissed or are also announced via `aria-live`; nothing important auto-disappears.
