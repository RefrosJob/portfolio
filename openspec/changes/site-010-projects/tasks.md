# Tasks

## 1. Content

- [ ] 1.1 Copy the three HMS images into `src/assets/` (verify with `cmp`), build the Projects body from the frame and port its `s-*` rules into `page.css`; verify `npm run build` and `npm run check` pass

## 2. Tests

- [ ] 2.1 Write `tests/e2e/fixtures/copy/projects.ts` and `tests/e2e/projects.spec.ts` for "Case-study copy matches the design", "Screens with captions and alt texts", "Nothing private is linked", "GitHub cards", "Layout at both widths" and "Accessibility of Projects"; verify it passes on both projects
- [ ] 2.2 Compare the section at 1440 and 390px with the frame (screenshots in the implementation report)

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
