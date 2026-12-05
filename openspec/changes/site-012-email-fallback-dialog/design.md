# Design

## Context

The DS bundle (vendored by SITE-002) has `hx-modal`, `hx-modal__panel`, `hx-modal__mark` and the CopyField box. SITE-011's `src/scripts/copy.ts` provides `copyText` / `bindCopyField`. SITE-006's `initMenu` closes the sheet. The design note forbids mounting the dialog inside the nav (its `backdrop-filter` traps fixed elements) or inside `.hx-reveal` / `.hx-stagger` (transforms do too).

## Decisions

- **Native `<dialog>` with `showModal()`**, as a direct child of `<body>`, with the `hx-modal` classes. It gives `aria-modal`, Escape, inert background and focus containment. `aria-labelledby` points at the title. The backdrop click is detected as a click whose target is the `<dialog>` itself (outside the panel). If `::backdrop` can't reproduce the DS dimmed overlay exactly, keep the DS `.hx-modal` overlay element inside the dialog and make `::backdrop` transparent.
- **Focus trap:** `showModal()` already confines Tab to the dialog plus the browser UI. A small keydown handler cycles Tab between Copy and Close so focus never leaves to the browser chrome (the design asks for Copy → Close cycling).
- **Scroll lock:** `document.documentElement.style.overflow = 'hidden'` while open, restored on close. Add `scrollbar-gutter: stable` on `html` in `page.css` to avoid a layout jump.
- **Triggers:** the five links carry `data-email-trigger` (and `data-email-subject="Full-time role"` / `"Contract work"`). `src/scripts/email-dialog.ts` exports `initEmailDialog(dialog: HTMLDialogElement, opts: { address: string; onBeforeOpen?(trigger: HTMLElement): HTMLElement | void }): () => void`. It uses one delegated `click` listener on the document for `[data-email-trigger]`, never calls `preventDefault`, and opens on the next task (`setTimeout(0)`), so the browser has handed the mailto to the OS before the modal steals focus. `onBeforeOpen` lets `main.ts` close the phone menu and return the menu button as the focus-return target.
- **Copy:** `bindCopyField(dialogCopyRoot, address)` from SITE-011; its state resets each time the dialog opens.
- **Motion:** the DS classes animate under `prefers-reduced-motion: no-preference` only (DS reduced-motion block). No extra CSS needed unless the visual check shows otherwise.
- **Tests:** unit tests (jsdom has partial `<dialog>` support: stub `showModal`/`close` where missing) for trigger delegation, subject text, focus return and the menu hook. The e2e listens for the `mailto:` navigation attempt with `page.on('request')` or a `beforeunload`-free check of `defaultPrevented` through an injected capture listener.

## Risks / Trade-offs

- [Some mail handlers navigate the page away for webmail-configured browsers] → the dialog is there when the visitor returns. The default action is kept on purpose (design rule).
- [Opening on `setTimeout(0)` can race with the OS mail app taking focus] → harmless: the dialog is open when the window regains focus.
