# SITE-012 — Email fallback dialog

## Why

The Email buttons are `mailto:` links. A visitor who reads mail in a browser and has no mail app set up gets nothing, and the main call to action fails silently (Q-035). Rev 7 adds a dialog that opens alongside the mail app with the address, a Copy button and Close (R16, Acceptance 13).

## What Changes

- One dialog at the page root (DS Modal `hx-modal*` with an HxCopyField box):
  - hex mark
  - title "Nothing happened? Write to this email instead!"
  - the explanatory text, plus "Suggested subject: …" when the button had one
  - the address with **Copy**, and **Close**
  - a centred panel on desktop, a bottom sheet at ≤ 720px
- Five triggers open it, without cancelling the mail link: Landing **Email me**, the phone menu's **Email me** (the menu closes first), Contact's **Email about a role** (subject "Full-time role"), **Email about a project** ("Contract work") and the Contact address link.
- Behaviour:
  - on open, focus moves to Copy and page scroll locks
  - Close, Escape or a click on the backdrop closes it
  - focus returns to the trigger (the menu button for the phone menu)
  - focus is trapped inside; `role="dialog"`, `aria-modal`, labelled by the title
  - the backdrop fades and the panel rises; no motion under reduced motion
- Copy reuses SITE-011's copy module and states.

Out of scope:
- Changing any `mailto:` href, or cancelling the mail app (the canvas does; the site must not).
- "Don't show again", storage or click tracking: none (no cookies or analytics).

## Capabilities

### New Capabilities
- `email-fallback`: the dialog that offers the address to copy whenever an email link is used.

### Modified Capabilities
None.

## Impact

- `index.html` (dialog markup as a direct child of `<body>`; `data-email-trigger` and optional `data-email-subject` on the five links), new `src/scripts/email-dialog.ts`, `src/main.ts`, `src/scripts/menu.ts` (a hook so the menu closes before the dialog opens).
- Tests: `tests/unit/email-dialog.test.ts`, `tests/e2e/email-fallback.spec.ts`.

## Pipeline

- Task ID: SITE-012
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, *Email dialog · …* frames (desktop and phone), DS Modal and CopyField (group *v1 · Overlays*, DS `1796510238-a6be` or later as vendored)
- Design docs: [[Features/SITE/email-fallback]], [[Features/SITE/note-2026-12-06-rev7-email-fallback]], [[Epics/SITE]] (R16, Acceptance 13), Q-035
- Depends on: SITE-006, SITE-007, SITE-011
- Size: M
- Test suites: Vitest `tests/unit/email-dialog.test.ts`; Playwright `tests/e2e/email-fallback.spec.ts` (desktop and phone)
