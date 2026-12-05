# SITE-011 — Contact

## Why

Contact is where a recruiter or client acts (R9): two offer cards with subject-prefilled email buttons, the address to write to directly, and the profile links. Rev 5 reworded both cards; rev 7 adds a Copy button beside the address.

## What Changes

- Two offer cards, side by side ≥ 721px:
  - "A full-time role", with **Email about a role** → `mailto:` with subject `Full-time role`
  - "A project or a contract", with **Email about a project** → subject `Contract work`
- `Or write directly`: the address as a large `mailto:` link with an inline ghost **Copy** button (HxCopyField inline). Copy shows **Copied** and the status line "Copied to your clipboard." for about 2.5s, or the blocked message.
- Ghost buttons **LinkedIn** and **GitHub**, with no Résumé button until the PDF exists (Q-025).
- A shared copy-to-clipboard module, reused by SITE-012.
- The frame's page rules (`s-grid2`, `s-offer-cta`, `s-stack`, `s-actions`, `s-contact__email`) in `page.css`.

Out of scope:
- The email fallback dialog that the mailto links also open: SITE-012.
- The footer: SITE-005.

## Capabilities

### New Capabilities
- `contact`: the Contact section's offers, direct address with Copy, and profile links.

### Modified Capabilities
None.

## Impact

- `index.html` (`#contact` body, before the footer), new `src/scripts/copy.ts`, `src/main.ts`, `src/styles/page.css`.
- Tests: `tests/unit/copy.test.ts`, `tests/e2e/contact.spec.ts`, `tests/e2e/fixtures/copy/contact.ts`.

## Pipeline

- Task ID: SITE-011
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, *Section · Contact* frame (`Contact.dc.html`), DS CopyField (inline), DS version as vendored by SITE-002
- Design docs: [[Features/SITE/contact]], [[Features/SITE/email-fallback]] (Copy), [[Features/SITE/note-2026-12-06-rev5-copy]], [[Epics/SITE]] (R9, R13, R16), Q-024, Q-025, Q-035
- Depends on: SITE-005
- Size: M
- Test suites: Vitest `tests/unit/copy.test.ts`; Playwright `tests/e2e/contact.spec.ts` (desktop and phone)
