# SITE-006 — Phone menu

## Why

At 720px and less the nav's section links are hidden (SITE-005). Phone visitors, likely most of those arriving from the LinkedIn app, need the designed menu to move between sections and reach the email button (R1, Acceptance 2).

## What Changes

- At ≤ 720px a 44×44 menu button (HxMenu) appears at the right of the nav; it opens a full-width sheet under the bar with the six section links (48px rows, hex bullets) and the primary **Email me** button, as in the *Phone · menu open* frame.
- Behaviour: the button toggles the sheet and carries `aria-expanded`, `aria-controls` and the label "Open menu" / "Close menu"; a link closes the sheet, the page scrolls to the section (native anchor) and focus moves to that section; Escape closes the sheet and returns focus to the button; widening the viewport past 720px closes it.
- A small TypeScript module, the first JavaScript on the page.

Out of scope:
- Closing on a tap outside the sheet, locking page scroll while open, focus trapping: not in the approved design (the sheet is not a modal). Not built.
- Desktop nav, anchors and smooth scrolling: SITE-005.
- The Landing and Contact email buttons: their section tasks.

## Capabilities

### New Capabilities
- `phone-menu`: the menu button and section sheet that replace the nav links on narrow viewports.

### Modified Capabilities
None.

## Impact

- `index.html`: menu button and sheet inside the existing `nav.hx-nav`. New: `src/scripts/menu.ts`; `src/main.ts` calls it.
- Tests: `tests/unit/menu.test.ts` (jsdom), `tests/e2e/phone-menu.spec.ts`.

## Pipeline

- Task ID: SITE-006
- Epic: [[Epics/SITE]]
- Design: SITE rev 6, *Phone · menu open* frame, *Nav* frame (`Features/SITE/artifacts/project/Nav.dc.html`), *Phone · 390 × 844* prototype; design note `Features/SITE/note-2026-12-05-in-page-links.md` (menu link closes, then scrolls; focus to the section)
- Design docs: [[Features/SITE/page-shell]] (Nav, In-page links, Accessibility), DS components HxMenu and HxNav, [[Epics/SITE]] (R1, R11; Acceptance 2, 6)
- Depends on: SITE-005
- Size: M
- Test suites: Vitest `tests/unit/menu.test.ts`; Playwright `tests/e2e/phone-menu.spec.ts` (phone project; desktop project checks the button stays hidden)
