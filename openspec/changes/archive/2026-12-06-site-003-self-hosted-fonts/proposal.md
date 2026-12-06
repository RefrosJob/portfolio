# SITE-003 — Self-hosted fonts

## Why

The design uses four typefaces (Space Grotesk for display, Inter for text, JetBrains Mono for labels, Pixelify Sans in the Gamedev zone). Loading them from Google Fonts sends every visitor's IP address to Google and adds a third-party request (Q-027, R15); the site must serve them itself, as small subset woff2 files, so it also stays inside the Lighthouse bar (Q-028).

## What Changes

- The four families are served from the site's own origin as woff2 files, in exactly the weights the approved design uses: Inter 400/500/600, Space Grotesk 500/600/700, JetBrains Mono 400/500, Pixelify Sans 400/500/600.
- Only the Latin and Latin Extended subsets are shipped (the page's copy is English, with names and Estonian-style characters at most); `font-display: swap`, so text is never invisible while fonts load.
- The font stacks keep their system fallbacks from the tokens (`--font-sans` etc.), unchanged.
- `README.md` credits the fonts and their licence (SIL Open Font License 1.1).

Out of scope:
- Preloading specific font files: measured and tuned in the motion and accessibility pass (later batch), only if Lighthouse needs it.
- The Google Fonts `@import` in the design system's bundle: already removed by SITE-002.
- Any change to type styles (sizes, weights per element): they come from the DS `hx-*` classes and the page CSS in later tasks.

## Capabilities

### New Capabilities
- `web-fonts`: which typefaces the site serves, from where, in which weights and subsets.

### Modified Capabilities
None.

## Impact

- New dependencies: `@fontsource/inter`, `@fontsource/space-grotesk`, `@fontsource/jetbrains-mono`, `@fontsource/pixelify-sans` (exact-pinned).
- New: `src/styles/fonts.css`; `src/styles/index.css` imports it first. `README.md` gains a Fonts credit.
- Built output gains hashed `.woff2` files under `dist/assets/`.
- Tests: `tests/e2e/fonts.spec.ts`, `tests/unit/fonts-build.test.ts`.

## Pipeline

- Task ID: SITE-003
- Epic: [[Epics/SITE]]
- Design: SITE rev 6, all frames (the type families and weights the design loads; DS `type.families`)
- Design docs: [[Features/SITE/page-shell]] (Assets: Fonts), [[Epics/SITE]] (R15, Acceptance 12), [[Delivery/Open-Questions]] (Q-027, Q-028)
- Depends on: SITE-002
- Size: S
- Test suites: Playwright `tests/e2e/fonts.spec.ts`; Vitest `tests/unit/fonts-build.test.ts` (reads `dist/` after a build)
