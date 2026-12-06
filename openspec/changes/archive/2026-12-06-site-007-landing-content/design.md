# Design

## Context

SITE-005 built `section.s-landing#top` with the `h1`. The design's Landing frame (`Features/SITE/artifacts/project/Landing.dc.html`) has the markup; its page rules are in the design's `site.css` (`.s-landing`, `__grid`, `__main`, `__name`, `__role`, `__lede`, `.s-actions`, `.s-facts`, plus their ≤ 720px rules). DS classes: `hx-status`, `hx-btn` / `hx-btn--ghost`, `hx-chips` / `hx-chip` / `hx-chip--learning`, `hx-portrait`, `hx-fact`, `hx-stagger`.

## Decisions

- **Markup** copied from the Landing frame: drop the canvas bindings (`onPointerMove`, `{{ }}` values, the dialog markup and the `mailMe` handler). Keep the classes, the `--i` indices and the inline text. The Email me `href` is the plain `mailto:` address. The field element is left out here; SITE-008 adds it.
- **Résumé button omitted** from the markup, not hidden with CSS: nothing then points to a missing file.
- **Portrait:** `src/assets/portrait-2026-hex.jpg` (29 KB, copied from the vault's `Design/system/project/assets/Photos/`) imported via the HTML `src` so Vite hashes it. Give it `width`/`height` matching the file's pixel size, `decoding="async"`, and no lazy loading (it's above the fold).
- **Page CSS:** port the frame's landing rules into `page.css`, values as tokens where the design used tokens. The design's literal sizes (72/76px name, 15/22px role, 18/30px lede) are the DS type styles (`display-xl`, the mono label style, `body-l`), so write them as in the design's `site.css`; they are design values, not one-offs.
- **Name under 720px: 48px / 52px** (approved design `site.css`; Q-037, auto-decided 2026-12-06). SITE-005 already put a `@media (max-width: 720px)` rule for `.s-landing__name` in `page.css` at 44px / 48px, from the DS note that Q-037 corrected. This task changes that rule to 48px / 52px and its comment to `/* DS display-xl: 48px/52px under 720px (Q-037). */`. It edits the existing rule rather than adding a second one.
- **Portrait first on phones** (Q-038, auto-decided 2026-12-06): port the design's `@media (max-width: 720px)` rules as they are, including `.s-landing__aside { order: -1 }` and `.s-landing .hx-portrait { width: 168px; justify-self: start; }`. Keep the frame's DOM order (`__main`, then `__aside`). The image is not focusable, so the keyboard order is unchanged, and a screen reader still reads the name before the photo.
- **Copy fixture:** `tests/e2e/fixtures/copy/landing.ts` exports the expected strings copied from the frame. The test reads `innerText` per element and normalises whitespace.

## Risks / Trade-offs

- [The stagger hides content if CSS animation fails] → the DS `hx-stagger` animates `from` a hidden state to the visible one, so content ends visible; the "Content visible after the stagger" scenario guards it.
- [The chip row wraps differently from the frame at 1440] → the visual check against the frame catches it; if the DS chips differ, report to design rather than restyle.
