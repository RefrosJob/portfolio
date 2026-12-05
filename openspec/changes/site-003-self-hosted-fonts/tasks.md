# Tasks

## 1. Fonts

- [ ] 1.1 Add the four `@fontsource/*` packages (exact-pinned); verify `npm ci` succeeds
- [ ] 1.2 Write `src/styles/fonts.css` with the 22 per-subset per-weight imports and import it first in `src/styles/index.css`; verify `npm run build` emits only `.woff2` font files in `dist/assets/`
- [ ] 1.3 Add a "Fonts" credit to `README.md` (the four families, SIL Open Font License 1.1, served from the site itself); verify it lists all four

## 2. Tests

- [ ] 2.1 Write `tests/unit/fonts-build.test.ts` for "Built font files match the list" and "Swap and fallbacks" (reads the built CSS and `dist/assets/`); verify it passes after `npm run build`
- [ ] 2.2 Add a CI step after the browser tests that runs `npx vitest run tests/unit/fonts-build.test.ts`; verify it runs on the task's pull request
- [ ] 2.3 Write `tests/e2e/fonts.spec.ts` for "Every font request is same-origin" and "The four families are usable" on both projects (use `document.fonts.load()`, not `check()`, which also returns true when no matching face exists); verify it passes

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
