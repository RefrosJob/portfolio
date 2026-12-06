# Tasks

## 1. Fonts

- [x] 1.1 Add the four `@fontsource/*` packages (exact-pinned); verify `npm ci` succeeds
- [x] 1.2 Write `src/styles/fonts.css` with the 22 `@font-face` rules (woff2 from `@fontsource/<family>/files/`, Fontsource's latin and latin-ext `unicode-range`) and import it first in `src/styles/index.css`; verify `npm run build` emits only `.woff2` font files in `dist/assets/`
- [x] 1.3 Add a "Fonts" credit to `README.md` (the four families, SIL Open Font License 1.1, served from the site itself); verify it lists all four

## 2. Tests

- [x] 2.1 Write `tests/unit/fonts-build.test.ts` for "Built font files match the list" and "Swap and fallbacks" (reads the built CSS and `dist/assets/`); verify it passes after `npm run build`
- [x] 2.2 Add a CI step after the browser tests that runs `npx vitest run tests/unit/fonts-build.test.ts`; verify `tests/unit/ci-workflow.test.ts` asserts the step comes after `npm run test:e2e`, and that the command passes locally after `npm run build` (the step going green on the pull request is checked by the secretary before merge; wording corrected after implementation)
- [x] 2.3 Write `tests/e2e/fonts.spec.ts` for "Every font request is same-origin" and "The four families are usable" on both projects (use `document.fonts.load()`, not `check()`, which also returns true when no matching face exists); verify it passes

## 3. Gates

- [x] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
