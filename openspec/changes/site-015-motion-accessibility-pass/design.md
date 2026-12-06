# Design

## Context

Sections arrive from SITE-007 to SITE-014, each with its own tests. SITE-004 supplies the page head (meta description, icons). The DS's reveal lives entirely inside `@supports (animation-timeline: view()) { .hx-reveal { … } }` (bundle.css), so a browser without scroll-driven animations gets no reveal rule at all; the DS reduced-motion block stops animations and transitions.

## Decisions

- **Reveal checks:** the test can't make Chromium lack `animation-timeline` (overriding `CSS.supports` in JS doesn't affect CSS `@supports`). Instead it verifies the end state such a browser gets: with the reveal animation forced off, every block is visible. This catches any base rule outside the `@supports` block that hides content. A second check brings each block in turn to the top of the viewport in real Chromium and expects it at opacity 1. It doesn't check all blocks at once: the DS reveal runs on `animation-timeline: view()`, so a block below the viewport is legitimately back at its start state.
- **Touch targets:** measured with `getBoundingClientRect()` on the element and, when present, its absolutely positioned `::before`/`::after` (read through `getComputedStyle`). A fix that doesn't change the look (padding with a matching negative margin, or a pseudo-element hit area) is in scope. One that changes the layout goes to the design inbox via the implementation report, and the element goes into a named exemption list in the test, each entry with a comment citing the design question; whoever implements design's answer removes the entry. So the task can finish, and the gap stays visible in the code.
- **Known failures from the shell (SITE-005 r1 reconciled, F1):** two elements fail the 44×44 check today. The nav brand (`.hx-nav__brand`) is about 26px high, set by the mark. Give it `min-height: 44px` (or an equivalent invisible hit area) in `src/styles/page.css`; the 64px nav leaves room, so nothing moves. The footer "Back to top ↑" (`.hx-root a.s-footer__top`, `hx-label`) is 18px high. Give it an absolutely positioned `::after` hit area of at least 44×44 centred on the link, inside a `position: relative` link, without changing its line-height or the footer's height. If either fix visibly changes the layout at 390×844 or 1440×900, use the exemption route above instead.
- **Privacy patterns** live in one array in `tests/e2e/page-quality.spec.ts`, exactly as in the spec, each with a comment. Dates (4-digit years) don't match the 7-or-more-digit phone rule. The phone rule runs on text and selected attributes only, never on `viewBox`, SVG path data, `srcset` or hashed file names.
- **Fixes allowed here:** `fetchpriority="high"` on the portrait, preloading the two above-the-fold font files, `width`/`height` on images, missing `hx-reveal` classes, `aria-hidden` on decorative layers, invisible hit-area extensions. Anything visible goes to the design inbox via the implementation report.

## Risks / Trade-offs

- [Many failures at once on the first run] → the task's scope is the checks plus invisible fixes; visible problems are listed for design, not solved here.
