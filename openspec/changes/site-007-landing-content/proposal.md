# SITE-007 — Landing content

## Why

The landing is the first screen a recruiter sees: who Robert is, what he builds, his stack, four headline facts and the ways to reach him (R4, Q-011). SITE-005 left only its `h1`; this change fills it as designed in rev 7, with the rev 5/6 wording (role line, lede, Vue chip, 2 wks tile).

## What Changes

- The landing's content inside `section#top`, two columns at ≥ 721px (text left, portrait right) and one column below (portrait first, above the status pill; Q-038):
  - status pill
  - the existing `h1`
  - two-line role
  - lede
  - CTAs: Email me, LinkedIn, GitHub
  - stack chips: 8 core, then 3 learning
  - hex portrait
  - four fact tiles (a row, 2×2 on phones)
- The load stagger (`.hx-stagger` with `--i` per child), shown at once under reduced motion.
- The portrait image served from the site with explicit dimensions.
- The design's landing page rules (`s-landing*`, `s-actions`, `s-facts`) ported to `src/styles/page.css`.

Out of scope:
- The hex field background and its pointer script: SITE-008.
- The email fallback dialog on Email me: SITE-012 (here Email me is a plain `mailto:` link).
- The Résumé (PDF) button: hidden at launch (Q-025, R13); it's added once epic RESUME ships the PDF, as its own task.

## Capabilities

### New Capabilities
- `landing`: the first screen's content, layout and load motion.

### Modified Capabilities
None.

## Impact

- `index.html` (landing section), `src/styles/page.css`, new `src/assets/portrait-2026-hex.jpg` (from the vault).
- Tests: `tests/e2e/landing.spec.ts`, `tests/e2e/fixtures/copy/landing.ts`.

## Pipeline

- Task ID: SITE-007
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, *Section · Landing* frame (`Landing.dc.html`), *Desktop · full page* and *Phone · full page* first screens
- Design docs: [[Features/SITE/landing]], [[Features/SITE/note-2026-12-06-rev5-copy]], [[Epics/SITE]] (R4, R10, R13)
- Depends on: SITE-005
- Size: M
- Test suites: Playwright `tests/e2e/landing.spec.ts` (desktop and phone)
