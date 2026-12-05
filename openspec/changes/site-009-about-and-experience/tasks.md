# Tasks

## 1. Content

- [ ] 1.1 Build the About body from the About frame and the Experience body from the Experience frame; port their `s-*` rules into `page.css`; verify `npm run build` and `npm run check` pass

## 2. Tests

- [ ] 2.1 Write the copy fixtures `about.ts` and `experience.ts`, and `tests/e2e/about-experience.spec.ts` for "About copy matches the design", "No private contact details", "Experience copy matches the design", "Tags render without list bullets", "Layout at both widths" and "Accessibility of both sections"; verify it passes on both projects
- [ ] 2.2 Compare both sections at 1440 and 390px with the frames (screenshots in the implementation report)

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
