# Tasks

## 1. Zone

- [ ] 1.1 Replace `#gamedev` with the frame's structure and content (keeping id, labels and tabindex), and port the `s-gamedev*` rules into `page.css`; verify `npm run build`, `npm run check` and SITE-005's `in-page-links.spec.ts` pass

## 2. Tests

- [ ] 2.1 Write `tests/e2e/fixtures/copy/gamedev.ts` and `tests/e2e/gamedev.spec.ts` for "Godot ground and bands", "Anchor still works", "Copy and pixel title", "Tiles are not links", "Mascot animates", "Reduced motion", "Layout at both widths" and "Accessibility of the zone"; verify it passes on both projects
- [ ] 2.2 Compare the section, including both bands, at 1440 and 390px with the frame (screenshots in the implementation report)

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
