# Design

## Context

Both sections exist from SITE-005 as `section.hx-section` with their headers. The frames hold the full markup with DS classes `hx-quote`, `hx-tag(s)`, `hx-timeline`, `hx-entry`, `hx-entry--past`, `hx-reveal`, plus page classes `s-two`, `s-prose`, `s-muted`, `s-stack`, `s-meta`, `s-meta__title`, `s-sub`, `s-entry-note`.

## Decisions

- **Markup** copied from the frames inside the existing `hx-container` after the header. Keep the frame's `hx-reveal` on the container as designed. The headers and ids stay exactly as SITE-005 made them.
- **Quote:** `<figure class="hx-quote"><blockquote>…</blockquote><figcaption>…</figcaption></figure>` as in the frame. No link or contact for the author (Q-006).
- **Arrows in dates** (`→`) are text characters; they render in the fallback font if the Latin subset lacks them (accepted in SITE-003).
- **Page CSS:** port the frame's rules for the listed `s-*` classes, including their ≤ 720px rules, into `page.css`.
- **Copy fixtures:** `about.ts` and `experience.ts`, copied from the frames.

## Risks / Trade-offs

- [Long bullets in the timeline wrap badly at 320px] → the no-horizontal-scroll scenario covers 320; visual check at 390.
