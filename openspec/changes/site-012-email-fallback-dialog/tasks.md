# Tasks

## 1. Dialog

- [ ] 1.1 Add the `<dialog>` markup (from the *Email dialog* frames) as a direct child of `<body>`, and `data-email-trigger` / `data-email-subject` on the five links; verify `npm run build` succeeds and the five links keep their hrefs
- [ ] 1.2 Implement `initEmailDialog()` in `src/scripts/email-dialog.ts` (delegated triggers without `preventDefault`, subject text, Copy binding, scroll lock, Tab cycle, backdrop click, focus return) and wire it in `src/main.ts` with the phone-menu hook; verify by hand in `npm run dev`
- [ ] 1.3 Write `tests/unit/email-dialog.test.ts` (trigger delegation, default not prevented, subject text, focus return, menu hook, cleanup); verify it passes

## 2. Browser tests

- [ ] 2.1 Write `tests/e2e/email-fallback.spec.ts` for "Mail link not cancelled", "Every trigger opens the dialog", "Subject shown only for subject buttons", "Focus in, trapped, and back", "Backdrop click and scroll lock", "Phone menu returns focus to the menu button", "Copy from the dialog", "Desktop panel and phone sheet" and "Mounted at the root, accessible"; verify it passes on both projects
- [ ] 2.2 Compare the open dialog at 1440 and 390px with the *Email dialog* frames (screenshots in the implementation report)

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
