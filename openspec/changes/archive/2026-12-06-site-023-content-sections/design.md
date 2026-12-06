# Design

## How to work through this change

Before Part 1, fix the shared axe helper (`tasks.md` section 1; SITE-007 PR review, F1). It waits for every finite animation to finish before scanning, but a scroll-driven animation (`animation-timeline: view()`, as on the DS `.hx-reveal` that Parts 2, 6 and 7 keep from the frames) only finishes once its element is scrolled into view. Below the fold its `finished` promise never resolves, so every axe scan run without reduced motion would wait until the test timeout. The fix filters on `a.timeline instanceof DocumentTimeline`, which keeps the landing stagger and other time-based animations, and drops scroll and view timelines. The helper scans the page as it is, so an element still at its reveal start state is scanned at that opacity. That is what a visitor sees before scrolling, and SITE-024's page-quality checks cover each block revealed.

Implement the parts in order. Each part keeps its own context, decisions and risks below. Commit after each part (a natural point for a context relay), with that part's own verify steps from `tasks.md` passing. The repo gates run once at the end, in the last section of `tasks.md`.

## Part 1 · Landing hex field (pointer-lit honeycomb) (was SITE-008)

### Context

The DS HexField (`bundle.css`, "Background hex field") draws the honeycomb with CSS masks and an accent glow at `--mx`/`--my`. `hx-field--drift` animates the glow by itself, and the DS reduced-motion block stops all animation. The design's canvas script computed percentages from `getBoundingClientRect()` on each pointer move. Here that becomes a throttled module.

### Decisions

- **Markup:** `<div class="hx-field hx-field--drift" aria-hidden="true"><div class="hx-field__glow"></div></div>` as the first child of `section.s-landing#top`. The section gets inline defaults `--mx: 70%; --my: 30%`. `.s-landing > .hx-container` keeps `position: relative; z-index: 1` (from the design's `site.css`).
- **Module** `src/scripts/field.ts` exports `initField(section: HTMLElement, env = { finePointer: matchMedia('(pointer: fine)'), reducedMotion: matchMedia('(prefers-reduced-motion: reduce)') }): () => void`.
  - With no fine pointer, or with reduced motion: return a no-op cleanup (drift stays; the DS stops animation under reduced motion).
  - Otherwise: a `pointermove` on the section stores the latest event, and one `requestAnimationFrame` per frame writes `--mx`/`--my` with one decimal and removes `hx-field--drift`.
  - `pointerleave` resets the values and adds `hx-field--drift`.
  - It listens to `change` on both media queries and re-applies (e.g. the user turns on reduced motion).
- **`@property`**: if the DS bundle already registers `--mx`/`--my`, nothing more is needed. If it doesn't, register them in `page.css` (`syntax: '<percentage>'`, `inherits: true`, `initial-value: 70%` / `30%`) and report to design that the DS lacks it.
- **Tests:** unit tests with fake media queries and a stubbed `requestAnimationFrame`; e2e with `page.mouse.move` on desktop and the phone project for touch.

### Risks / Trade-offs

- [Layout reads on every pointer move cost frames] → one `getBoundingClientRect()` per animation frame, not per event.
- [The glow lowers text contrast] → the DS caps the glow's strength; the axe scenario checks it with the glow under the lede.

## Part 2 · About and Experience (was SITE-009)

### Context

Both sections exist from SITE-005 as `section.hx-section` with their headers. The frames hold the full markup with DS classes `hx-quote`, `hx-tag(s)`, `hx-timeline`, `hx-entry`, `hx-entry--past`, `hx-reveal`, plus page classes `s-two`, `s-prose`, `s-muted`, `s-stack`, `s-meta`, `s-meta__title`, `s-sub`, `s-entry-note`.

### Decisions

- **Markup** copied from the frames inside the existing `hx-container` after the header. Keep the frame's `hx-reveal` on the container as designed. The headers and ids stay exactly as SITE-005 made them.
- **Quote:** `<figure class="hx-quote"><blockquote>…</blockquote><figcaption>…</figcaption></figure>` as in the frame. No link or contact for the author (Q-006).
- **Arrows in dates** (`→`) are text characters; they render in the fallback font if the Latin subset lacks them (accepted in SITE-003).
- **Page CSS:** port the frame's rules for the listed `s-*` classes, including their ≤ 720px rules, into `page.css`.
- **Copy fixtures:** `about.ts` and `experience.ts`, copied from the frames.

### Risks / Trade-offs

- [Long bullets in the timeline wrap badly at 320px] → the no-horizontal-scroll scenario covers 320; visual check at 390.

## Part 3 · Projects (was SITE-010)

### Context

The Projects frame holds the markup: DS `hx-case`, `hx-case__kicker`, `hx-tag(s)`, `hx-tag--accent`, `hx-shot`, `hx-shot__frame`, `hx-btn--ghost`, plus page classes. The screens on the canvas are blob uploads; their sources are `Features/SITE/assets/hms-chores.png`, `hms-meals.png`, `hms-conflicts.png` (about 30 KB each).

### Decisions

- **Markup** from the frame inside the existing container. Images use `src/assets/hms-*.png` (hashed by Vite), with `width`/`height` from the files' pixel sizes, `loading="lazy"` and `decoding="async"`.
- **View on GitHub** opens in the same tab, like the other external links.
- **Page CSS:** port the frame's rules for `s-grid2`, `s-span`, `s-hms`, `s-peeks` (white frame, fixed 300px height, image full width, cropped at the bottom), `s-repo`, `s-repo--soon`, `s-placeholder`, with their ≤ 720px rules.
- **Copy fixture:** `projects.ts` from the frame.

### Risks / Trade-offs

- [Image weight on mobile] → three ~30 KB PNGs, lazy-loaded below the fold.

## Part 4 · Contact (was SITE-011)

### Context

The Contact frame holds the markup: DS `hx-case`, `hx-btn`, `hx-btn--ghost`, `hx-copy` (inline variant), `hx-copy__value`, `hx-copy__status` (`--warn` for the blocked message), plus page classes. The footer is already there from SITE-005; the body goes before it. The design's canvas script cancels mailto clicks to show its dialog; the site doesn't (see SITE-012 (part 5 of this change)).

### Decisions

- **Markup** from the frame. Mailto hrefs use the public address exactly as in the frame. Drop the canvas bindings.
- **`src/scripts/copy.ts`:** exports `copyText(text: string): Promise<boolean>`, which uses `navigator.clipboard.writeText`, resolves `false` on rejection or a missing API, and never throws. It also exports `bindCopyField(root: HTMLElement, text: string, opts?: { resetMs?: number }): () => void`, which wires a Copy button and its status element to the two states, with a reset after 2500ms (one timer, restarted on each click). SITE-012 (part 5 of this change) reuses both.
- **No `execCommand('copy')` fallback:** deprecated. The blocked message tells the visitor how to copy by hand.
- **Page CSS:** port the frame's rules for `s-offer-cta`, `s-contact__email` (with the `.hx-root a.s-contact__email` colours) and the related layout rules.
- **Tests:** unit tests with a stubbed `navigator.clipboard` and fake timers. The e2e grants `clipboard-read`/`clipboard-write` on Chromium for the success case and overrides `navigator.clipboard.writeText` to reject for the blocked case.

### Risks / Trade-offs

- [The Clipboard API needs a secure context] → GitHub Pages is HTTPS and `localhost` counts as secure; elsewhere the blocked message covers it.

## Part 5 · Email fallback dialog (was SITE-012)

### Context

The DS bundle (vendored by SITE-002) has `hx-modal`, `hx-modal__panel`, `hx-modal__mark` and the CopyField box. SITE-011 (part 4 of this change)'s `src/scripts/copy.ts` provides `copyText` / `bindCopyField`. SITE-006's `initMenu` closes the sheet. The design note forbids mounting the dialog inside the nav (its `backdrop-filter` traps fixed elements) or inside `.hx-reveal` / `.hx-stagger` (transforms do too).

### Decisions

- **Native `<dialog>` with `showModal()`**, as a direct child of `<body>`, with the `hx-modal` classes. It gives `aria-modal`, Escape, inert background and focus containment. `aria-labelledby` points at the title. The backdrop click is detected as a click whose target is the `<dialog>` itself (outside the panel). If `::backdrop` can't reproduce the DS dimmed overlay exactly, keep the DS `.hx-modal` overlay element inside the dialog and make `::backdrop` transparent.
- **Focus trap:** `showModal()` already confines Tab to the dialog plus the browser UI. A small keydown handler cycles Tab between Copy and Close so focus never leaves to the browser chrome (the design asks for Copy → Close cycling).
- **Scroll lock:** `document.documentElement.style.overflow = 'hidden'` while open, restored on close. Add `scrollbar-gutter: stable` on `html` in `page.css` to avoid a layout jump.
- **Triggers:** the five links carry `data-email-trigger` (and `data-email-subject="Full-time role"` / `"Contract work"`). `src/scripts/email-dialog.ts` exports `initEmailDialog(dialog: HTMLDialogElement, opts: { address: string; onBeforeOpen?(trigger: HTMLElement): HTMLElement | void }): () => void`. It uses one delegated `click` listener on the document for `[data-email-trigger]`, never calls `preventDefault`, and opens on the next task (`setTimeout(0)`), so the browser has handed the mailto to the OS before the modal steals focus. `onBeforeOpen` lets `main.ts` close the phone menu and return the menu button as the focus-return target.
- **Copy:** `bindCopyField(dialogCopyRoot, address)` from SITE-011 (part 4 of this change); its state resets each time the dialog opens.
- **Motion:** the DS classes animate under `prefers-reduced-motion: no-preference` only (DS reduced-motion block). No extra CSS needed unless the visual check shows otherwise.
- **Tests:** unit tests (jsdom has partial `<dialog>` support: stub `showModal`/`close` where missing) for trigger delegation, subject text, focus return and the menu hook. The e2e listens for the `mailto:` navigation attempt with `page.on('request')` or a `beforeunload`-free check of `defaultPrevented` through an injected capture listener.

### Risks / Trade-offs

- [Some mail handlers navigate the page away for webmail-configured browsers] → the dialog is there when the visitor returns. The default action is kept on purpose (design rule).
- [Opening on `setTimeout(0)` can race with the OS mail app taking focus] → harmless: the dialog is open when the window regains focus.

## Part 6 · Agentic AI section (was SITE-013)

### Context

The frame `Features/SITE/artifacts/project/Agentic.dc.html` holds the markup with DS classes `hx-flow*` (gate steps outlined), `hx-shot` and `hx-mascot hx-mascot--thinking` / `--done` (24×24 sprite strips at 12 fps, in the bundle as data URIs, with role and label in the markup), plus page classes from the design's `site.css`, among them `.s-private` (the dashed "What stays private" card, `site.css` line 139).

### Decisions

- **Markup** from the frame, inside the existing container. Canvas bindings dropped; the `hx-reveal` class kept as designed.
- **Inline styles:** the frame's layout styles (`max-width:720px`, `color:var(--ink)`, `align-items:flex-start`) move to `page.css` classes (as in SITE-005). DS custom-property knobs (`--steps:6`, `--s:96px`) may stay inline. `720px` is the frame's value: the DS has no prose-width token (its only `720px` is the breakpoint), so it is written as is, with a comment naming the frame.
- **Private card:** `.s-private` ported from `site.css`, not a DS class.
- **Screenshot:** `src/assets/pipeboard-epics-redacted.png` (copied byte-for-byte from the vault's `Features/SITE/assets/`), with `loading="lazy"`, `decoding="async"` and the file's pixel size as `width`/`height`.
- **Mascots:** the DS mascot is a `<span>` with a background sprite. The markup gives it `role="img"` and `aria-label` with the alt text from the frame. The DS reduced-motion block stops the sprite on its first frame.
- **Guard test** `tests/unit/private-assets.test.ts`: walks `git ls-files` output and `dist/` when present. It fails on the file name `pipeboard-epics.png` or on a PNG whose SHA-256 equals the unredacted file's. The implementer computes that hash once from the vault file and writes it into the test, never the file itself.
- **Copy fixture** `agentic-ai.ts` from the frame.

- **Guard in CI:** CI runs `npm test` before the build, so there the guard sees only tracked files. Its `dist/` branch runs locally after a build and in SITE-017 (now SITE-024, part 4)'s `launch:check`. That is enough: a file can only reach `dist/` from a tracked source or a local copy, and the launch check covers the second.

### Risks / Trade-offs

- [Someone adds a newer screenshot later] → the guard catches only the known file. The design rule (redact, then a design revision) covers new ones.

## Part 7 · Gamedev zone (was SITE-014)

### Context

SITE-005 rendered `#gamedev` as a plain `hx-section`. The frame (`Gamedev.dc.html`) uses `section.s-gamedev` → `.hx-px-band` (aria-hidden) → `.hx-zone-godot.s-gamedev__body` → `.hx-container.hx-reveal` → header and content → `.hx-px-band.hx-px-band--out`. The DS remaps tokens inside `.hx-zone-godot` and switches section titles to the pixel face. The design's `site.css` has `.s-gamedev { position: relative; scroll-margin-top: 64px; }` and the `s-gamedev__*` layout rules.

### Decisions

- **Replace the section in place** with the frame's structure. Keep `id="gamedev"`, `aria-labelledby="gd-title"`, `tabindex="-1"` (from SITE-006) and the `h2` id.
- **Page CSS:** port `.s-gamedev`, `.s-gamedev__*` and their ≤ 720px rules.
- **Inline styles and raw colour:** the frame's `max-width:720px` and `margin-top:var(--space-6)` move to `page.css` classes (720px is the frame's value; the DS has no prose-width token). The lock icon's keyhole `fill="#202531"` becomes a class with `fill: var(--gd-bg)`.
- **Fonts:** Pixelify Sans is already self-hosted (SITE-003); no new font work.
- **Tests:** computed colours for the zone and text; the copy fixture; the tiles' link check; reduced motion via `document.getAnimations()` filtered to the section.

### Risks / Trade-offs

- [The restructure breaks SITE-005's anchor tests] → they stay in the suite; "Anchor still works" repeats the key check here.
