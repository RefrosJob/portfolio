# RESUME-006 — Print résumé, public PDF and site buttons

## Why

The public résumé from end to end, in one task: the print theme tokens, the print page filled from the built site's facts, the committed public PDF with its checks, and the Résumé buttons on the landing and in Contact that link to it.

This change consolidates RESUME-005, RESUME-001, RESUME-002, RESUME-004 (PC-004, user request 2026-12-06). Their full content is carried over unchanged, one part each, in the order they are implemented. A reference to an old ID says where that work lives now.

| Part | Was | Title |
|---|---|---|
| 1 | RESUME-005 (`resume-005-print-tokens`) | Print-theme tokens |
| 2 | RESUME-001 (`resume-001-print-page`) | Résumé print page from the site's content |
| 3 | RESUME-002 (`resume-002-public-pdf`) | Public résumé PDF |
| 4 | RESUME-004 (`resume-004-site-resume-buttons`) | Résumé buttons on the site |

### Part 1 · Print-theme tokens (was RESUME-005)

The résumé uses the design system's print theme (R1), which SITE-002's compiler deliberately leaves out of the site's tokens. The résumé print page (RESUME-001 (part 2 of this change)) needs those values as CSS custom properties.

### Part 2 · Résumé print page from the site's content (was RESUME-001)

The résumé must say nothing the site doesn't, from one content source (R6), and look like the approved one-page A4 design in the print theme (R1). Before a PDF can be made (RESUME-002 (part 3 of this change)), there must be a print page that renders that design and takes every fact it shares with the site from the site itself.

### Part 3 · Public résumé PDF (was RESUME-002)

Recruiters and applicant-tracking systems need a one-page, text-based PDF (R2, R5), served by the site at `/portfolio/resume.pdf` (R3). This task prints the public print page (RESUME-001 (part 2 of this change)) to that PDF and checks what ATS and readers rely on.

### Part 4 · Résumé buttons on the site (was RESUME-004)

Once `resume.pdf` exists, visitors should get it from the site: the Résumé (PDF) ghost buttons in Landing and Contact, as SITE's approved frames show (R7, SITE R13, Q-025). SITE left them out so nothing pointed at a missing file.

## What Changes

### Part 1 · Print-theme tokens (was RESUME-005)

- `compileTokens(tokens, theme = 'dark')` accepts `'print'`; the generator also writes `src/styles/generated/tokens-print.css` (git-ignored, like the site's generated CSS). The site never loads it.
- A golden fixture built from the RESUME design's `resume.css` plus the theme-independent tokens added to the DS since.

Out of scope:
- The print page itself: RESUME-001 (part 2 of this change).

### Part 2 · Résumé print page from the site's content (was RESUME-001)

- **Print page** `resume/index.html`: the *Main* frame's markup (DS `hx-cv-*`, `data-theme="print"`), with the frame's page rules (`.s-sheet`, `.s-ph`) in `resume/resume.css` and the self-hosted fonts. It is built by its own Vite config into `build/resume/` (git-ignored), never deployed, and served over `http://localhost` (its own preview port) whenever a browser opens it.
- **One content source:** every fact the résumé shares with the site is a slot, `data-cv="<key>"`, filled at build time from the built site (`dist/index.html`). The site's markup gets matching `data-cv` attributes, with no visible change. These facts are the contacts, the role line, where Robert is based, the profile sentence the site shares, the jobs (title, company, dates, place, tags and every bullet the site has word for word), the education, the languages and the reference. Text only the résumé has stays once, in the print page.
- A test fails when a sentence of résumé-only text also appears on the site (it should then be a slot), or when a key is missing or duplicated on the site.
- `npm run build` also builds the print page (public variant).

Out of scope:
- PDF output and its checks: RESUME-002 (part 3 of this change).
- The phone and the apply variant: RESUME-003 (now RESUME-007, part 1).
- Changing any copy: the approved designs are the source; a mismatch goes to design.

### Part 3 · Public résumé PDF (was RESUME-002)

- `npm run resume:pdf`: builds the site and print page, prints the print page with headless Chromium (Playwright) to A4 with backgrounds, sets the PDF title "Robert Efros · Résumé" and author "Robert Efros", fails if the content overflows the sheet or the PDF has more than one page, and writes `public/resume.pdf`.
- `public/resume.pdf` is committed, so the site's build and deploy need no browser. It is copied to `dist/` and served at `/portfolio/resume.pdf`.
- Checks on the committed PDF, in `npm test`: one A4 page; metadata; fonts embedded; selectable text in reading order; links to the email, LinkedIn, GitHub and the site; no phone-like number.
- A browser test fails when the committed PDF is stale (its text differs from the current print page).
- `AGENTS.md` notes: after changing résumé facts on the site, run `npm run resume:pdf` and commit the PDF.

Out of scope:
- The apply variant and the phone: RESUME-003 (now RESUME-007, part 1).
- The site's Résumé buttons: RESUME-004 (part 4 of this change).

### Part 4 · Résumé buttons on the site (was RESUME-004)

- Landing: a `Résumé (PDF)` ghost button between `Email me` and `LinkedIn`, linking to `resume.pdf`.
- Contact: a `Résumé (PDF)` ghost button after `GitHub`, linking to `resume.pdf`.
- The SITE requirements that said "no Résumé button until the PDF exists" become "a Résumé button to the PDF", with their tests updated.

Out of scope:
- The PDF itself: RESUME-002 (part 3 of this change).
- Download behaviour (`download` attribute, new tab): the frames link it plainly, in the same tab.

## Capabilities

### New Capabilities
- `resume-page`: the résumé print page and how it takes its content from the site. (part 2)
- `resume-pdf`: the public résumé PDF, how it is made and what it guarantees. (part 3)

### Modified Capabilities
- `design-tokens`: adds the print-theme output for the résumé (the site's output is unchanged). (part 1)
- `landing`: the calls to action include the Résumé button. (part 4)
- `contact`: the profile links include the Résumé button. (part 4)

## Impact

### Part 1 · Print-theme tokens (was RESUME-005)

- `scripts/design-system/compile-tokens.ts` and the generator script; new `tests/unit/print-tokens.test.ts` and its golden fixture.

### Part 2 · Résumé print page from the site's content (was RESUME-001)
- `scripts/preview-port.ts` (from SITE-022): adds `resumePort()`, used for every résumé preview.

- New `resume/index.html`, `resume/resume.css`, `resume/main.ts`, `vite.resume.config.ts`, `scripts/resume/site-facts.ts`, `scripts/resume/fill-slots.ts`; `data-cv` attributes in `index.html`; the `build` script; `.gitignore` (`build/`).
- Tests: `tests/unit/site-facts.test.ts`, `tests/unit/resume-single-source.test.ts`, `tests/e2e/resume-page.spec.ts`, `tests/e2e/fixtures/copy/resume-main.ts`.

### Part 3 · Public résumé PDF (was RESUME-002)

- New `scripts/resume/pdf.ts`, `scripts/resume/pdf-checks.ts`, `public/resume.pdf`; script `resume:pdf`; one line in `AGENTS.md`.
- New dev dependencies: `pdf-lib`, `pdfjs-dist` (exact-pinned).
- Tests: `tests/unit/resume-pdf.test.ts`, `tests/e2e/resume-current.spec.ts`.

### Part 4 · Résumé buttons on the site (was RESUME-004)

- `index.html` (two links); SITE-007's and SITE-011 (now SITE-023, part 4)'s e2e specs and copy fixtures.

## Pipeline

- Task ID: RESUME-006
- Epic: [[Epics/RESUME]]
- Design:
  - Part 1: RESUME rev 3, `resume.css` (`:root`, print theme); DS v1 `tokens.json` theme `print`
  - Part 2: RESUME rev 3, *Main* frame (`Main.dc.html`) and `resume.css`; DS v1 print theme (tokens from RESUME-005 (part 1 of this change)), component Resume (`hx-cv-*`)
  - Part 3: RESUME rev 3, *Main* frame (`Main.dc.html`)
  - Part 4: SITE rev 7, *Section · Landing* and *Section · Contact* frames (`Landing.dc.html`, `Contact.dc.html`: `hx-btn hx-btn--ghost`, `href="resume.pdf"`)
- Design docs:
  - Part 1: [[Features/RESUME/resume]], [[Epics/RESUME]] (R1)
  - Part 2: [[Features/RESUME/resume]], [[Epics/RESUME]] (R1, R6; outline 1–2)
  - Part 3: [[Features/RESUME/resume]] (Build, Edge cases), [[Epics/RESUME]] (R2, R3, R5; Acceptance 1–3)
  - Part 4: [[Epics/RESUME]] (R7; Acceptance 5), [[Epics/SITE]] (R13), Q-025
- Depends on: SITE-002, SITE-003, SITE-004, SITE-007, SITE-022 (Node types, `resume` in the browser type check, the `PW_PORT` helper and `playwright.config.ts` it rewrites), SITE-023
- Size: L (one implementer run with a context relay between parts)
- Split: Needs the site's landing, About/Experience and Contact (SITE-007, SITE-023) as its single source. Split from RESUME-007 for size, and so the work with the private phone file and the repository guard gets its own pull request.
- Test suites:
  - Part 1: Vitest `tests/unit/print-tokens.test.ts`
  - Part 2: Vitest `tests/unit/site-facts.test.ts`, `tests/unit/resume-single-source.test.ts`, `tests/unit/preview-port.test.ts` (résumé port cases); Playwright `tests/e2e/resume-page.spec.ts`
  - Part 3: Vitest `tests/unit/resume-pdf.test.ts`; Playwright `tests/e2e/resume-current.spec.ts`
  - Part 4: Playwright `tests/e2e/landing.spec.ts`, `tests/e2e/contact.spec.ts` (updated)
