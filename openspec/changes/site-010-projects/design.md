# Design

## Context

The Projects frame holds the markup: DS `hx-case`, `hx-case__kicker`, `hx-tag(s)`, `hx-tag--accent`, `hx-shot`, `hx-shot__frame`, `hx-btn--ghost`, plus page classes. The screens on the canvas are blob uploads; their sources are `Features/SITE/assets/hms-chores.png`, `hms-meals.png`, `hms-conflicts.png` (about 30 KB each).

## Decisions

- **Markup** from the frame inside the existing container. Images use `src/assets/hms-*.png` (hashed by Vite), with `width`/`height` from the files' pixel sizes, `loading="lazy"` and `decoding="async"`.
- **View on GitHub** opens in the same tab, like the other external links.
- **Page CSS:** port the frame's rules for `s-grid2`, `s-span`, `s-hms`, `s-peeks` (white frame, fixed 300px height, image full width, cropped at the bottom), `s-repo`, `s-repo--soon`, `s-placeholder`, with their ≤ 720px rules.
- **Copy fixture:** `projects.ts` from the frame.

## Risks / Trade-offs

- [Image weight on mobile] → three ~30 KB PNGs, lazy-loaded below the fold.
