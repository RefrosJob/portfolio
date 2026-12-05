# Design

## Context

Sections arrive from SITE-007 to SITE-014, each with its own tests. The DS gives `.hx-reveal` (scroll-driven, `animation-timeline: view()`, with an at-rest fallback) and a reduced-motion block. Lighthouse needs Chrome: Playwright's Chromium is already installed in CI.

## Decisions

- **Lighthouse runner** `scripts/lighthouse.ts`: starts `vite preview` (or reuses one on `localhost:4173`), launches Playwright's Chromium through `chrome-launcher` (`chromePath` = `chromium.executablePath()`), runs Lighthouse 3 times with the mobile preset, takes the median per category, prints a table and exits non-zero below the thresholds. Alternative (`@lhci/cli` with a server) rejected: no server needed for a gate. In CI it runs after the e2e step, on pull requests only.
- **Unsupported-timeline check:** an init script makes `CSS.supports('animation-timeline: view()')` return false and adds a stylesheet removing the reveal animation. This only verifies the end state the DS fallback must reach; a real old browser isn't needed.
- **Privacy scan patterns** live in one array in `tests/e2e/page-quality.spec.ts` with a comment per pattern; the fixed public strings (dates like `2019 → 2021`, `C2`) are allowed by the patterns' shape (dates use 4-digit years, which the 7-digit rule doesn't match).
- **Fixes allowed here:** `fetchpriority="high"` on the portrait, preloading the two above-the-fold font files, `width`/`height` on images, missing `hx-reveal` classes, `aria-hidden` on decorative layers. Anything visible goes to the design inbox via the implementation report.

## Risks / Trade-offs

- [Lighthouse Performance varies on CI runners] → median of 3 runs; if the CI score flaps around 90 while local runs pass, the reconciler routes it to spec to adjust the run setup (not the threshold, which is the user's Q-028).
