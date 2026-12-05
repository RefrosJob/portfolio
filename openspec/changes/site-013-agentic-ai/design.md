# Design

## Context

The frame `Features/SITE/artifacts/project/Agentic.dc.html` holds the markup with DS classes `hx-flow*` (gate steps outlined), `hx-shot` and `hx-mascot hx-mascot--thinking` / `--done` (24×24 sprite strips at 12 fps, in the bundle as data URIs, with role and label in the markup), plus page classes from the design's `site.css`, among them `.s-private` (the dashed "What stays private" card, `site.css` line 139).

## Decisions

- **Markup** from the frame, inside the existing container. Canvas bindings dropped; the `hx-reveal` class kept as designed.
- **Inline styles:** the frame's layout styles (`max-width:720px`, `color:var(--ink)`, `align-items:flex-start`) move to `page.css` classes (as in SITE-005). DS custom-property knobs (`--steps:6`, `--s:96px`) may stay inline. `720px` is the frame's value: the DS has no prose-width token (its only `720px` is the breakpoint), so it is written as is, with a comment naming the frame.
- **Private card:** `.s-private` ported from `site.css`, not a DS class.
- **Screenshot:** `src/assets/pipeboard-epics-redacted.png` (copied byte-for-byte from the vault's `Features/SITE/assets/`), with `loading="lazy"`, `decoding="async"` and the file's pixel size as `width`/`height`.
- **Mascots:** the DS mascot is a `<span>` with a background sprite. The markup gives it `role="img"` and `aria-label` with the alt text from the frame. The DS reduced-motion block stops the sprite on its first frame.
- **Guard test** `tests/unit/private-assets.test.ts`: walks `git ls-files` output and `dist/` when present. It fails on the file name `pipeboard-epics.png` or on a PNG whose SHA-256 equals the unredacted file's. The implementer computes that hash once from the vault file and writes it into the test, never the file itself.
- **Copy fixture** `agentic-ai.ts` from the frame.

- **Guard in CI:** CI runs `npm test` before the build, so there the guard sees only tracked files. Its `dist/` branch runs locally after a build and in SITE-017's `launch:check`. That is enough: a file can only reach `dist/` from a tracked source or a local copy, and the launch check covers the second.

## Risks / Trade-offs

- [Someone adds a newer screenshot later] → the guard catches only the known file. The design rule (redact, then a design revision) covers new ones.
