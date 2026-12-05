# RESUME-002 — Public résumé PDF

## Why

Recruiters and applicant-tracking systems need a one-page, text-based PDF (R2, R5), served by the site at `/portfolio/resume.pdf` (R3). This task prints the public print page (RESUME-001) to that PDF and checks what ATS and readers rely on.

## What Changes

- `npm run resume:pdf`: builds the site and print page, prints the print page with headless Chromium (Playwright) to A4 with backgrounds, sets the PDF title "Robert Efros · Résumé" and author "Robert Efros", fails if the content overflows the sheet or the PDF has more than one page, and writes `public/resume.pdf`.
- `public/resume.pdf` is committed, so the site's build and deploy need no browser. It is copied to `dist/` and served at `/portfolio/resume.pdf`.
- Checks on the committed PDF, in `npm test`: one A4 page; metadata; fonts embedded; selectable text in reading order; links to the email, LinkedIn, GitHub and the site; no phone-like number.
- A browser test fails when the committed PDF is stale (its text differs from the current print page).
- `AGENTS.md` notes: after changing résumé facts on the site, run `npm run resume:pdf` and commit the PDF.

Out of scope:
- The apply variant and the phone: RESUME-003.
- The site's Résumé buttons: RESUME-004.

## Capabilities

### New Capabilities
- `resume-pdf`: the public résumé PDF, how it is made and what it guarantees.

### Modified Capabilities
None.

## Impact

- New `scripts/resume/pdf.ts`, `scripts/resume/pdf-checks.ts`, `public/resume.pdf`; script `resume:pdf`; one line in `AGENTS.md`.
- New dev dependencies: `pdf-lib`, `pdfjs-dist` (exact-pinned).
- Tests: `tests/unit/resume-pdf.test.ts`, `tests/e2e/resume-current.spec.ts`.

## Pipeline

- Task ID: RESUME-002
- Epic: [[Epics/RESUME]]
- Design: RESUME rev 3, *Main* frame (`Main.dc.html`)
- Design docs: [[Features/RESUME/resume]] (Build, Edge cases), [[Epics/RESUME]] (R2, R3, R5; Acceptance 1–3)
- Depends on: RESUME-001
- Size: M
- Test suites: Vitest `tests/unit/resume-pdf.test.ts`; Playwright `tests/e2e/resume-current.spec.ts`
