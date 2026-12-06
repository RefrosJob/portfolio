# web-fonts Specification

## Purpose
The site serves its four typefaces itself, as subset woff2 files in the weights the design uses, so no visitor request goes to a third party for fonts.

## Requirements

### Requirement: Fonts served from the site's own origin
The page SHALL load Inter, Space Grotesk, JetBrains Mono and Pixelify Sans only from its own origin, and SHALL make no request to Google Fonts or any other third-party host.

#### Scenario: Every font request is same-origin
- **WHEN** the built page is opened and fonts have finished loading
- **THEN** every request of type `font` is to the page's own origin under `/portfolio/`, and no request goes to `fonts.googleapis.com` or `fonts.gstatic.com`

#### Scenario: The four families are usable
- **WHEN** the built page is opened and `document.fonts.load()` is called for `600 72px "Space Grotesk"`, `400 16px "Inter"`, `500 13px "JetBrains Mono"` and `500 16px "Pixelify Sans"`
- **THEN** each call resolves to at least one font face whose status is `loaded` (the same-origin scenario covers where it came from)

### Requirement: Only the weights and subsets the design uses
The build SHALL ship woff2 files only, for exactly these weights (normal style): Inter 400, 500, 600; Space Grotesk 500, 600, 700; JetBrains Mono 400, 500; Pixelify Sans 400, 500, 600; and only for the Latin and Latin Extended subsets.

#### Scenario: Built font files match the list
- **WHEN** the site is built
- **THEN** `dist/assets/` contains woff2 files for each listed family, weight and subset (latin, latin-ext), and no font file for another weight, an italic style, another subset (e.g. cyrillic, greek, vietnamese) or another format (woff, ttf)

### Requirement: Text stays visible while fonts load
Every `@font-face` rule SHALL use `font-display: swap`, and the font stacks SHALL keep the design system's fallbacks.

#### Scenario: Swap and fallbacks
- **WHEN** the built CSS is inspected
- **THEN** every `@font-face` rule has `font-display: swap`, and `--font-sans` still ends in `system-ui, sans-serif` and `--font-mono` in `monospace`
