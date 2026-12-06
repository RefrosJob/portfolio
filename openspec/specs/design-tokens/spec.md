# design-tokens Specification

## Purpose
The site takes every visual value and component class from design system v1 (Hex) in its dark theme, vendored into the repo, and ships none of the design system's legacy layer or remote font imports.

## Requirements

### Requirement: Dark-theme tokens as CSS custom properties
The page SHALL define, on its root, one CSS custom property per design-system v1 token in the dark theme, with the names and values the approved SITE design uses (its `site.css` `:root` block): colours (including `--accent`, `--accent-soft` and the `--gd-*` Godot set), spacing, `--px-step`, radius, shadow, breakpoint, hex shapes, durations, easings, glows and the four font stacks `--font-sans`, `--font-display`, `--font-mono`, `--font-pixel`.

#### Scenario: Compiled values match the approved design
- **WHEN** the token compiler runs on the vendored `tokens.json`
- **THEN** its output declares every custom property of the design's `:root` block with an identical value, e.g. `--bg: #0b0d12`, `--accent-amber: #ffb02e`, `--gd-accent: #6fb3ec`, `--space-24: 96px`, `--duration-slow: 600ms`

#### Scenario: Page root uses the dark ground
- **WHEN** the built page is opened
- **THEN** the computed `--bg` on the root is `#0b0d12` and the page body's background colour is `rgb(11, 13, 18)`

### Requirement: No legacy or print values on the site
The compiled tokens SHALL contain no v0 `legacy-*` token, no legacy font stack (`Outfit`, `Roboto`) and no print-theme value.

#### Scenario: Legacy and print values excluded
- **WHEN** the token compiler runs
- **THEN** its output contains no property whose name starts with `--legacy-`, no `--font-outfit` or `--font-roboto`, and none of the print-theme values (e.g. `--bg` is never `#ffffff`)

### Requirement: Component layer without legacy rules or remote imports
The site's component stylesheet SHALL contain the design system's v1 `hx-*` layer and SHALL NOT contain any `lg-*` rule or any `@import`.

#### Scenario: Extracted layer is v1 only
- **WHEN** the component layer is derived from the vendored `bundle.css`
- **THEN** it contains the rules for `.hx-root`, `.hx-btn`, `.hx-nav`, `.hx-sheet`, `.hx-section`, `.hx-zone-godot`, `.hx-reveal` and the `prefers-reduced-motion` block, and contains no `.lg-` selector, no `@import` and no `fonts.googleapis.com`

#### Scenario: Built CSS makes no remote request
- **WHEN** the built site is opened
- **THEN** no request goes to `fonts.googleapis.com`, `fonts.gstatic.com` or any host other than the site's own

### Requirement: Generated styles stay in step with the vendored sources
The token and component stylesheets SHALL be generated from `design-system/` on every `dev` and `build`, so the site cannot drift from the vendored design system.

#### Scenario: Build regenerates
- **WHEN** a value in `design-system/tokens.json` changes and `npm run build` runs
- **THEN** the built CSS carries the new value without any manual step
