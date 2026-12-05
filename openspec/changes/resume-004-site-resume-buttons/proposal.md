# RESUME-004 — Résumé buttons on the site

## Why

Once `resume.pdf` exists, visitors should get it from the site: the Résumé (PDF) ghost buttons in Landing and Contact, as SITE's approved frames show (R7, SITE R13, Q-025). SITE left them out so nothing pointed at a missing file.

## What Changes

- Landing: a `Résumé (PDF)` ghost button between `Email me` and `LinkedIn`, linking to `resume.pdf`.
- Contact: a `Résumé (PDF)` ghost button after `GitHub`, linking to `resume.pdf`.
- The SITE requirements that said "no Résumé button until the PDF exists" become "a Résumé button to the PDF", with their tests updated.

Out of scope:
- The PDF itself: RESUME-002.
- Download behaviour (`download` attribute, new tab): the frames link it plainly, in the same tab.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `landing`: the calls to action include the Résumé button.
- `contact`: the profile links include the Résumé button.

## Impact

- `index.html` (two links); SITE-007's and SITE-011's e2e specs and copy fixtures.

## Pipeline

- Task ID: RESUME-004
- Epic: [[Epics/RESUME]]
- Design: SITE rev 7, *Section · Landing* and *Section · Contact* frames (`Landing.dc.html`, `Contact.dc.html`: `hx-btn hx-btn--ghost`, `href="resume.pdf"`)
- Design docs: [[Epics/RESUME]] (R7; Acceptance 5), [[Epics/SITE]] (R13), Q-025
- Depends on: RESUME-002, SITE-007, SITE-011
- Size: S
- Test suites: Playwright `tests/e2e/landing.spec.ts`, `tests/e2e/contact.spec.ts` (updated)
