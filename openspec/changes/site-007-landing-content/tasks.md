# Tasks

## 1. Content

- [ ] 1.1 Copy `portrait-2026-hex.jpg` into `src/assets/` (verify with `cmp` against the vault) and build the landing markup from the Landing frame (no field, no résumé button, plain mailto); verify `npm run build` succeeds and the portrait is hashed in `dist/assets/`
- [ ] 1.2 Port the landing page rules (desktop and ≤ 720px) from the design's `site.css` into `src/styles/page.css`, changing SITE-005's phone name rule from 44/48 to 48/52px (design.md, Q-037); verify `npm run check` passes

## 2. Tests

- [ ] 2.1 Write `tests/e2e/fixtures/copy/landing.ts` from the frame and `tests/e2e/landing.spec.ts` for "Copy matches the design", "CTA targets", "Chips in order with the learning style", "Portrait loads", "Desktop and phone layouts", "Name size per breakpoint", "Reduced motion shows everything at once" and "Content visible after the stagger", plus an axe scan of the landing; verify it passes on both projects
- [ ] 2.2 Compare the landing at 1440 and 390px with the design's first screens (screenshots in the implementation report); verify layout, copy, colours and type match

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
