# Tasks

## 1. Shared test support (before any part adds `hx-reveal`)

- [ ] 1.1 In `tests/e2e/support/axe.ts`, wait only on time-based animations (`a.timeline instanceof DocumentTimeline`), so scroll-driven `.hx-reveal` animations below the fold no longer hold the scan; add `tests/e2e/axe-helper.spec.ts` for "Scroll-driven animation does not hold the scan" and "Time-based animation is still awaited"; verify it passes on both projects, and that the existing axe scans still pass

## 2. Part 1 · Landing hex field (pointer-lit honeycomb) (was SITE-008)

- [ ] 2.1 Add the field markup and section defaults; implement `initField()` in `src/scripts/field.ts` and call it from `src/main.ts`; verify in `npm run dev` that the glow follows the mouse
- [ ] 2.2 Write `tests/unit/field.test.ts` (jsdom): writes once per frame, leave resets and adds drift, no listeners without a fine pointer or with reduced motion, media change re-applies, cleanup removes listeners; verify it passes
- [ ] 2.3 Write `tests/e2e/hex-field.spec.ts` for "Field is decorative", "Glow follows the pointer", "Pointer leaves", "Touch device drifts", "Reduced motion is static" and "Contrast with the glow under the lede"; verify it passes

## 3. Part 2 · About and Experience (was SITE-009)

- [ ] 3.1 Build the About body from the About frame and the Experience body from the Experience frame; port their `s-*` rules into `page.css`; verify `npm run build` and `npm run check` pass
- [ ] 3.2 Write the copy fixtures `about.ts` and `experience.ts`, and `tests/e2e/about-experience.spec.ts` for "About copy matches the design", "No private contact details", "Experience copy matches the design", "Tags render without list bullets", "Layout at both widths" and "Accessibility of both sections"; verify it passes on both projects
- [ ] 3.3 Compare both sections at 1440 and 390px with the frames (screenshots in the implementation report)

## 4. Part 3 · Projects (was SITE-010)

- [ ] 4.1 Copy the three HMS images into `src/assets/` (verify with `cmp`), build the Projects body from the frame and port its `s-*` rules into `page.css`; verify `npm run build` and `npm run check` pass
- [ ] 4.2 Write `tests/e2e/fixtures/copy/projects.ts` and `tests/e2e/projects.spec.ts` for "Case-study copy matches the design", "Screens with captions and alt texts", "Nothing private is linked", "GitHub cards", "Layout at both widths" and "Accessibility of Projects"; verify it passes on both projects
- [ ] 4.3 Compare the section at 1440 and 390px with the frame (screenshots in the implementation report)

## 5. Part 4 · Contact (was SITE-011)

- [ ] 5.1 Implement `copyText()` and `bindCopyField()` in `src/scripts/copy.ts`; write `tests/unit/copy.test.ts` (success, rejection, missing API, label and status states, reset after 2500ms, restart on a second click, cleanup); verify it passes
- [ ] 5.2 Build the Contact body from the frame (before the footer), bind the inline Copy in `src/main.ts`, and port the `s-*` rules into `page.css`; verify `npm run build` and `npm run check` pass
- [ ] 5.3 Write `tests/e2e/fixtures/copy/contact.ts` and `tests/e2e/contact.spec.ts` for "Offer copy and links", "Copy succeeds", "Copy blocked", "Copy on phones", "Profile links" and "Accessibility of Contact"; verify it passes on both projects
- [ ] 5.4 Compare the section at 1440 and 390px with the frame (screenshots in the implementation report)

## 6. Part 5 · Email fallback dialog (was SITE-012)

- [ ] 6.1 Add the `<dialog>` markup (from the *Email dialog* frames) as a direct child of `<body>`, and `data-email-trigger` / `data-email-subject` on the five links; verify `npm run build` succeeds and the five links keep their hrefs
- [ ] 6.2 Implement `initEmailDialog()` in `src/scripts/email-dialog.ts` (delegated triggers without `preventDefault`, subject text, Copy binding, scroll lock, Tab cycle, backdrop click, focus return) and wire it in `src/main.ts` with the phone-menu hook; verify by hand in `npm run dev`
- [ ] 6.3 Write `tests/unit/email-dialog.test.ts` (trigger delegation, default not prevented, subject text, focus return, menu hook, cleanup); verify it passes
- [ ] 6.4 Write `tests/e2e/email-fallback.spec.ts` for "Mail link not cancelled", "Every trigger opens the dialog", "Subject shown only for subject buttons", "Focus in, trapped, and back", "Backdrop click and scroll lock", "Phone menu returns focus to the menu button", "Copy from the dialog", "Desktop panel and phone sheet" and "Mounted at the root, accessible"; verify it passes on both projects
- [ ] 6.5 Compare the open dialog at 1440 and 390px with the *Email dialog* frames (screenshots in the implementation report)

## 7. Part 6 · Agentic AI section (was SITE-013)

- [ ] 7.1 Copy `pipeboard-epics-redacted.png` into `src/assets/` (verify with `cmp`), build the section body from the frame and port its page rules into `page.css`; verify `npm run build` and `npm run check` pass
- [ ] 7.2 Write `tests/unit/private-assets.test.ts` for "Unredacted image never ships" (hash computed once from the vault file); verify it passes
- [ ] 7.3 Write `tests/e2e/fixtures/copy/agentic-ai.ts` and `tests/e2e/agentic-ai.spec.ts` for "Copy matches the design", "Gates are marked", "Screenshot shown", "Mascots animate", "Mascots under reduced motion", "Flow orientation" and "Accessibility of the section"; verify it passes on both projects
- [ ] 7.4 Compare the section at 1440 and 390px with the frame (screenshots in the implementation report)

## 8. Part 7 · Gamedev zone (was SITE-014)

- [ ] 8.1 Replace `#gamedev` with the frame's structure and content (keeping id, labels and tabindex), and port the `s-gamedev*` rules into `page.css`; verify `npm run build`, `npm run check` and SITE-005's `in-page-links.spec.ts` pass
- [ ] 8.2 Write `tests/e2e/fixtures/copy/gamedev.ts` and `tests/e2e/gamedev.spec.ts` for "Godot ground and bands", "Anchor still works", "Copy and pixel title", "Tiles are not links", "Mascot animates", "Reduced motion", "Layout at both widths" and "Accessibility of the zone"; verify it passes on both projects
- [ ] 8.3 Compare the section, including both bands, at 1440 and 390px with the frame (screenshots in the implementation report)

## 9. Gates

- [ ] 9.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
