# Design

## Context

The DS HexField (`bundle.css`, "Background hex field") draws the honeycomb with CSS masks and an accent glow at `--mx`/`--my`. `hx-field--drift` animates the glow by itself, and the DS reduced-motion block stops all animation. The design's canvas script computed percentages from `getBoundingClientRect()` on each pointer move. Here that becomes a throttled module.

## Decisions

- **Markup:** `<div class="hx-field hx-field--drift" aria-hidden="true"><div class="hx-field__glow"></div></div>` as the first child of `section.s-landing#top`. The section gets inline defaults `--mx: 70%; --my: 30%`. `.s-landing > .hx-container` keeps `position: relative; z-index: 1` (from the design's `site.css`).
- **Module** `src/scripts/field.ts` exports `initField(section: HTMLElement, env = { finePointer: matchMedia('(pointer: fine)'), reducedMotion: matchMedia('(prefers-reduced-motion: reduce)') }): () => void`.
  - With no fine pointer, or with reduced motion: return a no-op cleanup (drift stays; the DS stops animation under reduced motion).
  - Otherwise: a `pointermove` on the section stores the latest event, and one `requestAnimationFrame` per frame writes `--mx`/`--my` with one decimal and removes `hx-field--drift`.
  - `pointerleave` resets the values and adds `hx-field--drift`.
  - It listens to `change` on both media queries and re-applies (e.g. the user turns on reduced motion).
- **`@property`**: if the DS bundle already registers `--mx`/`--my`, nothing more is needed. If it doesn't, register them in `page.css` (`syntax: '<percentage>'`, `inherits: true`, `initial-value: 70%` / `30%`) and report to design that the DS lacks it.
- **Tests:** unit tests with fake media queries and a stubbed `requestAnimationFrame`; e2e with `page.mouse.move` on desktop and the phone project for touch.

## Risks / Trade-offs

- [Layout reads on every pointer move cost frames] → one `getBoundingClientRect()` per animation frame, not per event.
- [The glow lowers text contrast] → the DS caps the glow's strength; the axe scenario checks it with the glow under the lede.
