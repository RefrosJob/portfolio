# Tasks

## 1. Content

- [ ] 1.1 Copy `pipeboard-epics-redacted.png` into `src/assets/` (verify with `cmp`), build the section body from the frame and port its page rules into `page.css`; verify `npm run build` and `npm run check` pass

## 2. Tests

- [ ] 2.1 Write `tests/unit/private-assets.test.ts` for "Unredacted image never ships" (hash computed once from the vault file); verify it passes
- [ ] 2.2 Write `tests/e2e/fixtures/copy/agentic-ai.ts` and `tests/e2e/agentic-ai.spec.ts` for "Copy matches the design", "Gates are marked", "Screenshot shown", "Mascots animate", "Mascots under reduced motion", "Flow orientation" and "Accessibility of the section"; verify it passes on both projects
- [ ] 2.3 Compare the section at 1440 and 390px with the frame (screenshots in the implementation report)

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
