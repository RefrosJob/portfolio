# Tasks

## 1. Copy module

- [ ] 1.1 Implement `copyText()` and `bindCopyField()` in `src/scripts/copy.ts`; write `tests/unit/copy.test.ts` (success, rejection, missing API, label and status states, reset after 2500ms, restart on a second click, cleanup); verify it passes

## 2. Content

- [ ] 2.1 Build the Contact body from the frame (before the footer), bind the inline Copy in `src/main.ts`, and port the `s-*` rules into `page.css`; verify `npm run build` and `npm run check` pass

## 3. Tests

- [ ] 3.1 Write `tests/e2e/fixtures/copy/contact.ts` and `tests/e2e/contact.spec.ts` for "Offer copy and links", "Copy succeeds", "Copy blocked", "Copy on phones", "Profile links" and "Accessibility of Contact"; verify it passes on both projects
- [ ] 3.2 Compare the section at 1440 and 390px with the frame (screenshots in the implementation report)

## 4. Gates

- [ ] 4.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
