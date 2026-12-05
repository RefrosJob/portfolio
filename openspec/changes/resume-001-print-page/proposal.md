# RESUME-001 — Résumé print page from the site's content

## Why

The résumé must say nothing the site doesn't, from one content source (R6), and look like the approved one-page A4 design in the print theme (R1). Before a PDF can be made (RESUME-002), there must be a print page that renders that design and takes every fact it shares with the site from the site itself.

## What Changes

- **Print-theme tokens:** the token compiler gains the `print` theme, output to a separate generated file that the site never loads.
- **Print page** `resume/index.html`: the *Main* frame's markup (DS `hx-cv-*`, `data-theme="print"`), with the frame's page rules (`.s-sheet`, `.s-ph`) in `resume/resume.css` and the self-hosted fonts. It is built by its own Vite config into `build/resume/` (git-ignored), never deployed.
- **One content source:** every fact the résumé shares with the site is a slot, `data-cv="<key>"`, filled at build time from the built site (`dist/index.html`). The site's markup gets matching `data-cv` attributes, with no visible change. These facts are the contacts, the jobs (title, company, dates, place, tags), the education, the languages and the reference. Text only the résumé has stays once, in the print page.
- A test fails when a sentence of résumé-only text also appears on the site (it should then be a slot), or when a key is missing or duplicated on the site.
- `npm run build` also builds the print page (public variant).

Out of scope:
- PDF output and its checks: RESUME-002.
- The phone and the apply variant: RESUME-003.
- Changing any copy: the approved designs are the source; a mismatch goes to design.

## Capabilities

### New Capabilities
- `resume-page`: the résumé print page and how it takes its content from the site.

### Modified Capabilities
- `design-tokens`: adds the print-theme output for the résumé (the site's output is unchanged).

## Impact

- New `resume/index.html`, `resume/resume.css`, `resume/main.ts`, `vite.resume.config.ts`, `scripts/resume/site-facts.ts`, `scripts/resume/fill-slots.ts`; the print output of `scripts/design-system/` (`src/styles/generated/tokens-print.css`, git-ignored); `data-cv` attributes in `index.html`; the `build` script; `.gitignore` (`build/`).
- Tests: `tests/unit/print-tokens.test.ts`, `tests/unit/site-facts.test.ts`, `tests/unit/resume-single-source.test.ts`, `tests/e2e/resume-page.spec.ts`, `tests/e2e/fixtures/copy/resume-main.ts`.

## Pipeline

- Task ID: RESUME-001
- Epic: [[Epics/RESUME]]
- Design: RESUME rev 3, *Main* frame (`Main.dc.html`) and `resume.css`; DS v1 print theme, component Resume (`hx-cv-*`)
- Design docs: [[Features/RESUME/resume]], [[Epics/RESUME]] (R1, R6; outline 1–2)
- Depends on: SITE-002, SITE-003, SITE-004, SITE-007, SITE-009, SITE-011
- Size: M
- Test suites: Vitest `tests/unit/print-tokens.test.ts`, `tests/unit/site-facts.test.ts`, `tests/unit/resume-single-source.test.ts`; Playwright `tests/e2e/resume-page.spec.ts`
