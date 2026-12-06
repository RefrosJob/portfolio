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

### Requirement: Print-theme tokens for the résumé
The token compiler SHALL also produce the print theme's custom properties in a separate generated file used only by the résumé print page. Like the site's output, it SHALL contain every theme-independent token (including the Gamedev `gd-*` colours and `--font-pixel`), so it has the same 62 property names as the site's tokens, with print values where the theme sets them. The site's compiled tokens SHALL stay free of print values.

#### Scenario: Print tokens match the design
- **WHEN** `compileTokens(tokens, 'print')` runs on the vendored `tokens.json`
- **THEN** its `:root` has 62 properties: the 50 of the RESUME design's `resume.css` `:root` block with exactly its values (e.g. `--bg: #ffffff`, `--accent-amber: #b25e00`), plus the 12 theme-independent properties that DS version added since (11 `--gd-*` colours and `--font-pixel`), with their `tokens.json` values (golden fixture)

#### Scenario: Same names as the site
- **WHEN** the property names of the print output and the site output are compared
- **THEN** they are the same set

#### Scenario: Site tokens unchanged
- **WHEN** `compileTokens(tokens)` runs as before
- **THEN** its output equals the SITE golden fixture, with no print value
