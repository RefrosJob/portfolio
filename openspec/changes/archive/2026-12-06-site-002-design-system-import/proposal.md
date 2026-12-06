# SITE-002 — Design system import (tokens and hx-* layer)

## Why

R3 requires every colour, type, spacing, radius, glow and motion value to come from design system v1 (Hex), and every component to use its `hx-*` classes. The design system lives in the vault, not in the repo, and its `components/bundle.css` also carries the v0 legacy layer and an `@import` from Google Fonts, which the site must not ship (R15, Q-027; and it costs load time against the Lighthouse bar, Q-028).

## What Changes

- The design system's v1 sources are vendored into `design-system/` (verbatim copies of `tokens.json` and `components/bundle.css`, plus a `SOURCE.md` naming the DS version and sync date), with a script to re-sync them from the vault.
- A token compiler turns `tokens.json` into CSS custom properties for the dark theme (`--bg`, `--accent`, `--gd-*`, `--space-*`, `--radius-*`, `--glow-*`, `--duration-*`, `--ease-*`, `--font-*`, …), exactly the set and values the approved design compiled.
- A component-layer step derives the site's `hx-*` stylesheet from `bundle.css`: the v1 layer only, without the legacy `lg-*` rules and without the Google Fonts `@import`.
- Both outputs are generated before `dev` and `build`, and the page loads them, with the page root in the dark theme (`.hx-root`).

Out of scope:
- Fonts themselves: SITE-003 (this change removes the remote import; until SITE-003 the page falls back to system fonts).
- Any page markup beyond the root class: SITE-005.
- The print theme (resume): epic RESUME.

## Capabilities

### New Capabilities
- `design-tokens`: the site's visual values and component classes come only from the vendored design system v1, in the dark theme.

### Modified Capabilities
None.

## Impact

- New: `design-system/tokens.json`, `design-system/bundle.css`, `design-system/SOURCE.md`, `scripts/design-system/compile-tokens.ts`, `scripts/design-system/extract-hx-layer.ts`, `scripts/design-system/generate.ts`, `scripts/sync-design-system.ts`, `src/styles/index.css`.
- Generated (git-ignored): `src/styles/generated/tokens.css`, `src/styles/generated/hx.css`.
- `package.json`: scripts `ds`, `predev`, `prebuild`, `ds:sync`. `index.html`: `data-theme="dark"` and the `hx-root` class. `src/main.ts` imports the styles.
- Tests: `tests/unit/design-system.test.ts`, `tests/e2e/design-tokens.spec.ts`.

## Pipeline

- Task ID: SITE-002
- Epic: [[Epics/SITE]]
- Design: SITE rev 6, all frames (the design's `site.css` `:root` block is the token oracle); design system Efros Portfolio v1 (Hex), as vendored at sync time (the approved design used `1796498414-4a85`)
- Design docs: [[Features/SITE/page-shell]], [[Design/README]], [[Features/SITE/artifacts/README]]
- Depends on: SITE-001
- Size: M
- Test suites: Vitest `tests/unit/design-system.test.ts`; Playwright `tests/e2e/design-tokens.spec.ts`
