# Tasks

## 1. PDF

- [ ] 1.1 Add `pdf-lib` and `pdfjs-dist` (exact-pinned); implement `scripts/resume/pdf-checks.ts` and `scripts/resume/pdf.ts` and the `resume:pdf` script; run it and commit `public/resume.pdf`
- [ ] 1.2 Verify "Overflow fails the build" by hand with `RESUME_TEST_OVERFLOW=1` (output in the implementation report)

## 2. Tests

- [ ] 2.1 Add `tests/unit/resume-pdf.test.ts` for "Page size and count", "Reading order", "Fonts embedded", "Links", "Metadata", "No phone in the public PDF" and "Phone refuses the write"; verify it passes
- [ ] 2.2 Add `tests/e2e/resume-current.spec.ts` for "Served by the site" and "Not stale"; verify it passes, and that it fails after a temporary change to a site fact (then revert)
- [ ] 2.3 Add the AGENTS.md line on regenerating the PDF; open the PDF and compare with the *Main* frame (screenshot in the implementation report)

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
