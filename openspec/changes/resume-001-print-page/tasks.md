# Tasks

## 1. Tokens and page

- [ ] 1.1 Extend `compileTokens` with the print theme, write `tokens-print.css`, and add `tests/unit/print-tokens.test.ts` for "Print tokens match the design" and "Site tokens unchanged"; verify it passes
- [ ] 1.2 Build `resume/index.html` from the *Main* frame with `data-cv` slots, `resume/resume.css`, `resume/main.ts` and `vite.resume.config.ts`; extend the `build` script and `.gitignore`; verify `npm run build` writes `build/resume/index.html`

## 2. One source

- [ ] 2.1 Implement `scripts/resume/site-facts.ts` (`extractFacts`) and `fill-slots.ts`, and add `tests/unit/site-facts.test.ts` for "Facts extracted" and "Missing or duplicate key fails"; verify it passes
- [ ] 2.2 Add the `data-cv` attributes to `index.html` per the key table; verify "Site unchanged to the eye" (the full e2e suite passes)
- [ ] 2.3 Add `tests/unit/resume-single-source.test.ts` for "No duplicated sentences"; verify it passes after a build

## 3. Page checks

- [ ] 3.1 Write `tests/e2e/fixtures/copy/resume-main.ts` and `tests/e2e/resume-page.spec.ts` (opens `build/resume/index.html`) for "Copy matches the design", "Print theme and fonts", "Fits the sheet", "Same skills" and "No duplicated sentences"; verify it passes; compare with the *Main* frame (screenshot in the implementation report)

## 4. Gates

- [ ] 4.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
