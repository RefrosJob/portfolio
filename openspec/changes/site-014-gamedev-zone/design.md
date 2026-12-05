# Design

## Context

SITE-005 rendered `#gamedev` as a plain `hx-section`. The frame (`Gamedev.dc.html`) uses `section.s-gamedev` → `.hx-px-band` (aria-hidden) → `.hx-zone-godot.s-gamedev__body` → `.hx-container.hx-reveal` → header and content → `.hx-px-band.hx-px-band--out`. The DS remaps tokens inside `.hx-zone-godot` and switches section titles to the pixel face. The design's `site.css` has `.s-gamedev { position: relative; scroll-margin-top: 64px; }` and the `s-gamedev__*` layout rules.

## Decisions

- **Replace the section in place** with the frame's structure. Keep `id="gamedev"`, `aria-labelledby="gd-title"`, `tabindex="-1"` (from SITE-006) and the `h2` id.
- **Page CSS:** port `.s-gamedev`, `.s-gamedev__*` and their ≤ 720px rules.
- **Inline styles and raw colour:** the frame's `max-width:720px` and `margin-top:var(--space-6)` move to `page.css` classes (720px is the frame's value; the DS has no prose-width token). The lock icon's keyhole `fill="#202531"` becomes a class with `fill: var(--gd-bg)`.
- **Fonts:** Pixelify Sans is already self-hosted (SITE-003); no new font work.
- **Tests:** computed colours for the zone and text; the copy fixture; the tiles' link check; reduced motion via `document.getAnimations()` filtered to the section.

## Risks / Trade-offs

- [The restructure breaks SITE-005's anchor tests] → they stay in the suite; "Anchor still works" repeats the key check here.
