# SITE-021 — No dead menu button without JavaScript

## Why

SITE-006 shows the phone menu button through the DS rule `@media (max-width: 720px) { .hx-menu-btn { display: inline-flex; } }`. Its sheet opens only through `initMenu`. With JavaScript off, phone visitors therefore see a button that does nothing. SITE-006's design accepted that (design.md, "No-JS fallback"). `Features/SITE/page-shell.md` asks the opposite: the shell's links must work with JavaScript off (SITE-006 r1 reconciled, F3). The links in the sheet cannot work while the sheet cannot open, but a control that visibly does nothing is worse than no control. Without JavaScript, phone visitors scroll and use deep links, which already work.

## What Changes

- When scripting is off, the menu button is not shown. This uses CSS only: `@media (scripting: none) { .hx-root .hx-menu-btn { display: none; } }` in `src/styles/page.css`. With scripting on, nothing changes, and nothing flashes while the module loads.
- A browser test proves both states on the phone viewport.

Out of scope:
- A menu that opens without JavaScript (CSS-only or `<details>` disclosure). That changes the control's design and would be a design question. Design records the no-JS phone behaviour in `page-shell.md` (design inbox).
- Desktop: the nav links are plain anchors and already work without JavaScript.
- Any change to `initMenu` or the sheet (SITE-006).

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `phone-menu`: adds a requirement for the no-JavaScript state.

## Impact

- `src/styles/page.css` (one rule).
- Tests: `tests/e2e/menu-no-js.spec.ts`.

## Pipeline

- Task ID: SITE-021
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, *Phone menu* (`MobileMenu.dc.html`); no visible change with JavaScript on
- Design docs: [[Features/SITE/page-shell]] (In-page links), Reviews/SITE-006/r1-reconciled.md (F3)
- Depends on: SITE-006
- Size: S
- Test suites: Playwright `tests/e2e/menu-no-js.spec.ts` (phone project, plus one desktop check)
