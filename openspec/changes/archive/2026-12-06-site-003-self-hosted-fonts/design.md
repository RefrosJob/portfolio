# Design

## Context

SITE-002 removed the design system's Google Fonts `@import` and defines `--font-sans`, `--font-display`, `--font-mono`, `--font-pixel` with system fallbacks. The design canvas loads `Inter:400;500;600`, `JetBrains Mono:400;500`, `Pixelify Sans:400;500;600`, `Space Grotesk:500;600;700` (see the `<helmet>` of any `Features/SITE/artifacts/project/*.dc.html`). All four are under the SIL Open Font License 1.1.

## Goals / Non-Goals

**Goals:** no third-party request; only the bytes the page can use.

**Non-Goals:** variable fonts, preloading, `size-adjust` fallback metrics (possible later tuning, not required by the design).

## Decisions

- **Fontsource packages, `@font-face` rules written out.** `src/styles/fonts.css` declares the 22 `@font-face` rules itself (11 weights × 2 subsets). Each rule points at `@fontsource/<family>/files/<family>-<subset>-<weight>-normal.woff2` and carries Fontsource's own latin or latin-ext `unicode-range`, copied from the package's per-weight CSS (`<weight>.css`). Vite copies the referenced woff2 files into `dist/assets/` with hashed names and rewrites the URLs, so they resolve under `/portfolio/`. The ranges mean a browser fetches the Latin Extended file only when the page uses such a character. Importing Fontsource's per-subset CSS (e.g. `@fontsource/inter/latin-400.css`) was rejected after inspecting 5.3.0: those files also link a `.woff` fallback and carry no `unicode-range`. (This bullet was corrected after implementation; the first version of this design proposed those imports.) Alternatives: downloading files by hand into `public/fonts/` (no versioning, manual subsetting) and running a subsetting tool in the build (more tooling for a few KB) were rejected.
- **Only woff2.** Each rule's `src` names one woff2 file; the unit test guards against regressions (e.g. if someone imports the package's `index.css` or a per-subset CSS file, which pull in `.woff` files or every subset).
- **Order:** `src/styles/index.css` imports `fonts.css` before the tokens and the `hx-*` layer.
- **Build test** `tests/unit/fonts-build.test.ts`: skips with a clear message when `dist/` is missing; otherwise lists `dist/assets/*`, maps Fontsource file names (`<family>-<subset>-<weight>-normal-<hash>.woff2`) to (family, subset, weight), and compares the set with the spec's list; fails on any `.woff`, `.ttf` or other subset. CI runs `npm test` before the build, so the job runs this test file again after the build (`npx vitest run tests/unit/fonts-build.test.ts`) in a step added after `npm run test:e2e`.

## Risks / Trade-offs

- [Some glyphs the copy uses (e.g. `→` U+2192) are not in Fontsource's Latin range] → they render in the stack's system fallback; no remote request is made. The visual check against the design (later section tasks) will show if one matters; then the fix is adding that range, as its own change.
- [Fontsource file naming changes in a major version] → versions are exact-pinned; the build test fails loudly on unknown names.
- [The copied `unicode-range` values go stale when a Fontsource pin moves] → whoever moves a pin copies the ranges again from the new per-weight CSS. No test pins the ranges (SITE-003 r1 reconciled, F3).
- [Font bytes on mobile] → ~11 small Latin files (about 15–25 KB each); only the faces the first screen uses are fetched first. Lighthouse is measured in the later pass.
