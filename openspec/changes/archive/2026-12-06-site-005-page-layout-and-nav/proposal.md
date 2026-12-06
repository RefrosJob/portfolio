# SITE-005 — Page layout, nav and in-page links

## Why

Every section task needs the page frame first: the sticky nav, the section order and anchors, the section headers, the footer, and in-page links that work (R1, R2, R11). The user found that the header links did nothing in the design prototype (a canvas-only bug); the design role added an explicit rule for the real site (design note 2026-12-05, R1 updated), which this change implements.

## What Changes

- The page skeleton in the main document, in the design's order: the sticky nav (HxNav), the landing section `#top` with only its `h1` "Robert Efros" for now, then six sections `#about`, `#experience`, `#projects`, `#agentic-ai`, `#gamedev`, `#contact`, each with its section header (index label and `h2`, exact design copy) inside an `hx-container`, and the footer at the end of Contact.
- Desktop nav (≥ 721px): the brand (hex mark and `robert.efros`, to `#top`) and six links. At ≤ 720px the links hide (the menu button comes in SITE-006).
- In-page links: plain `<a href="#id">` anchors that work without JavaScript; smooth scrolling by CSS, off under reduced motion; a 64px scroll margin; the hash updates; deep links (`/portfolio/#gamedev`) open at their section; no shadow DOM or iframes around sections.
- Keyboard: the DS focus ring on every link; logical tab order.
- No horizontal scrolling from 320 to 1920px.

Out of scope:
- Phone menu button and sheet: SITE-006.
- Section bodies: the landing content, hex field and stagger (Landing task), About and Experience, Projects, Agentic AI, Gamedev zone styling (pixel bands, Godot colours, pixel title), Contact cards: later SITE batch. Those tasks fill the skeleton and keep its ids, headings and anchors.
- Scroll reveals (`hx-reveal`) and the full motion and accessibility pass: later batch.
- A current-section highlight in the nav: the DS Nav card describes one, but the approved SITE design doesn't show it and the shell doc limits JavaScript to the menu and the pointer; not built.

## Capabilities

### New Capabilities
- `page-shell`: the page's frame: section order and anchors, sticky nav, section headers, footer, in-page navigation, keyboard focus and responsive limits.

### Modified Capabilities
None.

## Impact

- `index.html` (body markup). New: `src/styles/page.css` (page-level rules from the design's `site.css` that the shell needs), imported by `src/styles/index.css` after the `hx-*` layer.
- Tests: `tests/e2e/page-shell.spec.ts`, `tests/e2e/in-page-links.spec.ts`.

## Pipeline

- Task ID: SITE-005
- Epic: [[Epics/SITE]]
- Design: SITE rev 6, *Desktop · full page* (1440) and *Phone · full page* (390) frames, *Nav* frame (`Features/SITE/artifacts/project/Nav.dc.html`), section headers of every section frame, footer of *Section · Contact*; design note `Features/SITE/note-2026-12-05-in-page-links.md`
- Design docs: [[Features/SITE/page-shell]] (Page map, Nav, Layout, In-page links, Accessibility), [[Features/SITE/contact]] (Footer), [[Epics/SITE]] (R1, R2, R3, R11; Acceptance 2, 6, 7)
- Depends on: SITE-002, SITE-003
- Size: M
- Test suites: Playwright `tests/e2e/page-shell.spec.ts`, `tests/e2e/in-page-links.spec.ts` (desktop and phone projects)
