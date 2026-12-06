# Tasks

## 1. Part 1 · Print-theme tokens (was RESUME-005)

- [x] 1.1 Extend `compileTokens` with the theme argument, write `tokens-print.css` from the generator, and add `tests/unit/print-tokens.test.ts` with its golden fixture for "Print tokens match the design", "Same names as the site" and "Site tokens unchanged"; verify it passes

## 2. Part 2 · Résumé print page from the site's content (was RESUME-001)

- [x] 2.1 Build `resume/index.html` from the *Main* frame with `data-cv` slots, `resume/resume.css`, `resume/main.ts` and `vite.resume.config.ts`; extend the `build` script and `.gitignore`; add `resumePort()` to `scripts/preview-port.ts` with `tests/unit/preview-port.test.ts` cases for "Default résumé port", "Résumé port follows PW_PORT", "Chosen résumé port" and "Invalid résumé port", then the résumé preview and the second Playwright `webServer` on that port; verify `npm run build` writes `build/resume/index.html` and the preview serves it styled
- [x] 2.2 Implement `scripts/resume/site-facts.ts` (`extractFacts`) and `fill-slots.ts`, and add `tests/unit/site-facts.test.ts` for "Facts extracted" and "Missing or duplicate key fails"; verify it passes
- [x] 2.3 Add the `data-cv` attributes to `index.html` per the key table (wrapping spans where needed); verify "Site unchanged to the eye" (the full e2e suite passes)
- [x] 2.4 Add `tests/unit/resume-single-source.test.ts` for "No duplicated sentences"; verify it passes after a build
- [x] 2.5 Write `tests/e2e/fixtures/copy/resume-main.ts` and `tests/e2e/resume-page.spec.ts` (opens the print page from its `http://localhost` preview) for "Copy matches the design", "Print theme and fonts", "Fits the sheet", "Same skills" and "No duplicated sentences"; verify it passes; compare with the *Main* frame (screenshot in the implementation report)
- [x] 2.6 Verify "Two runs at once with the résumé preview" by hand: in two worktrees on one machine, `PW_PORT=4174 npm run test:e2e` in one and `PW_PORT=4175 npm run test:e2e` in the other, at the same time; both pass (both outputs in the implementation report)

## 3. Part 3 · Public résumé PDF (was RESUME-002)

- [x] 3.1 Add `pdf-lib` and `pdfjs-dist` (exact-pinned); implement `scripts/resume/pdf-checks.ts` and `scripts/resume/pdf.ts` and the `resume:pdf` script; run it and commit `public/resume.pdf`
- [x] 3.2 Verify "Overflow fails the build" by hand with `RESUME_TEST_OVERFLOW=1` (output in the implementation report)
- [x] 3.3 Add `tests/unit/resume-pdf.test.ts` for "Page size and count", "Reading order", "Fonts embedded", "Links", "Metadata", "No phone in the public PDF" and "Phone refuses the write"; verify it passes
- [x] 3.4 Add `tests/e2e/resume-current.spec.ts` for "Served by the site" and "Not stale"; verify it passes, and that it fails after a temporary change to a site fact (then revert)
- [x] 3.5 Add the AGENTS.md line on regenerating the PDF; open the PDF and compare with the *Main* frame (screenshot in the implementation report)

## 4. Part 4 · Résumé buttons on the site (was RESUME-004)

- [x] 4.1 Add the two links from the frames; update SITE-007's and SITE-011 (now SITE-023, part 4)'s e2e specs and fixtures for "CTA targets", "Résumé opens the PDF", "Profile links" and "Accessibility of Contact"; verify they pass on both projects; compare Landing and Contact with the frames at 1440 and 390px (screenshots in the implementation report)

## 5. Gates

- [x] 5.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
