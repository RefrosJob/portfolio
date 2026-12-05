# Design

## Context

The Contact frame holds the markup: DS `hx-case`, `hx-btn`, `hx-btn--ghost`, `hx-copy` (inline variant), `hx-copy__value`, `hx-copy__status` (`--warn` for the blocked message), plus page classes. The footer is already there from SITE-005; the body goes before it. The design's canvas script cancels mailto clicks to show its dialog; the site doesn't (see SITE-012).

## Decisions

- **Markup** from the frame. Mailto hrefs use the public address exactly as in the frame. Drop the canvas bindings.
- **`src/scripts/copy.ts`:** exports `copyText(text: string): Promise<boolean>`, which uses `navigator.clipboard.writeText`, resolves `false` on rejection or a missing API, and never throws. It also exports `bindCopyField(root: HTMLElement, text: string, opts?: { resetMs?: number }): () => void`, which wires a Copy button and its status element to the two states, with a reset after 2500ms (one timer, restarted on each click). SITE-012 reuses both.
- **No `execCommand('copy')` fallback:** deprecated. The blocked message tells the visitor how to copy by hand.
- **Page CSS:** port the frame's rules for `s-offer-cta`, `s-contact__email` (with the `.hx-root a.s-contact__email` colours) and the related layout rules.
- **Tests:** unit tests with a stubbed `navigator.clipboard` and fake timers. The e2e grants `clipboard-read`/`clipboard-write` on Chromium for the success case and overrides `navigator.clipboard.writeText` to reject for the blocked case.

## Risks / Trade-offs

- [The Clipboard API needs a secure context] → GitHub Pages is HTTPS and `localhost` counts as secure; elsewhere the blocked message covers it.
