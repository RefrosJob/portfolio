# Design

## Context

SITE-005 built `nav.hx-nav[aria-label="Sections"]` with the brand and the desktop links, and native anchors with smooth scrolling. The DS provides `.hx-menu-btn` (shown only at ≤ 720px) and `.hx-sheet` (absolute, under the 64px bar; 48px link rows with hex bullets; `.hx-btn` for Email me). The design's Nav frame has the exact markup, including the two inline SVG icons (three lines; a cross when open). It renders the sheet only while open; on the real page it is always in the DOM and toggled with `hidden`.

## Goals / Non-Goals

**Goals:** the designed menu with correct ARIA and focus; a small, testable module.

**Non-Goals:** modal behaviour (focus trap, scroll lock, tap-outside); an animated open/close (not drawn; the DS gives none).

## Decisions

- **Markup** inside the existing nav, after the links list:
  ```html
  <button type="button" class="hx-menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="menu-sheet">
    <svg …three lines… class="hx-menu-btn__open" aria-hidden="true"/> <svg …cross… class="hx-menu-btn__close" aria-hidden="true" hidden/>
  </button>
  <div class="hx-sheet" id="menu-sheet" hidden>
    six <a href="#…">…</a>, then <a class="hx-btn" href="mailto:<public address>">Email me</a>
  </div>
  ```
  The sheet stays inside the `nav` as in the design, so there is one "Sections" landmark. The SVG paths come from the Nav frame. The two icons swap with `hidden` (icon state follows `aria-expanded`).
- **Module** `src/scripts/menu.ts` exports `initMenu(nav: HTMLElement, mql: MediaQueryList = matchMedia('(max-width: 720px)')): () => void` (returns a cleanup function, for tests). It:
  - toggles on button click: sets `hidden` on the sheet, `aria-expanded`, `aria-label`, the icons;
  - on a click on a sheet anchor with an in-page `href`: closes the sheet, lets the native navigation happen (no `preventDefault`), then focuses the target section. The six sections get `tabindex="-1"` in `index.html` so they can take focus. The focus call is `section.focus({ preventScroll: true })`, so the native smooth scroll is not cut short;
  - on `keydown` Escape (listener on the document, active only while open): closes and focuses the button;
  - on the media query's `change` to not matching: closes.
  `src/main.ts` calls `initMenu(document.querySelector('nav.hx-nav')!)`.
- **No-JS fallback**: without JavaScript the button does nothing and the sheet stays hidden. Phone visitors can still scroll and use deep links. The cost of a CSS-only toggle (checkbox hack, wrong semantics) isn't worth it for a near-empty audience.
- **Focus ring on sections**: programmatic focus after a tap doesn't match `:focus-visible` in current browsers, so no ring flashes on touch. After keyboard activation the DS ring shows on the section, which is the expected cue.
- **Tests:** `tests/unit/menu.test.ts` (jsdom; a fake `MediaQueryList` with a `change` dispatcher) covers toggle state, link closes and focuses the target, Escape closes and focuses the button, media change closes, cleanup removes listeners. `tests/e2e/phone-menu.spec.ts` covers the spec scenarios on the phone project and "button hidden" on desktop.

## Risks / Trade-offs

- [Focusing the section can jump the scroll in browsers that ignore `preventScroll`] → all target browsers support it; the e2e "Menu link to Gamedev" scenario checks the final position.
- [`tabindex="-1"` on sections] → it doesn't add them to the Tab order; axe accepts it.
