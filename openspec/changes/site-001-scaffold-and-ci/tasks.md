# Tasks

## 1. Project setup

- [x] 1.1 Create `package.json` (name `portfolio`, private, `type: module`, `engines.node >=24`, exact-pinned dev dependencies: vite, typescript, @biomejs/biome, vitest, jsdom, @playwright/test, @axe-core/playwright), `.nvmrc` (`24`) and `package-lock.json` via `npm install`; verify `npm ci` succeeds on a clean checkout
- [x] 1.2 Add `.gitignore` (node_modules, dist, playwright-report, test-results, src/styles/generated) and verify `git status` is clean after a build and a test run
- [x] 1.3 Add `vite.config.ts` (`base: '/portfolio/'`), `tsconfig.json` (strict, noEmit, erasableSyntaxOnly, moduleResolution bundler), `index.html` (`lang="en"`, charset, viewport, `<title>Robert Efros · Full-stack engineer</title>`, module script `src/main.ts`) and an empty `src/main.ts`; verify `npm run build` writes `dist/index.html` whose asset URLs start with `/portfolio/`
- [x] 1.4 Add `biome.json` (lint + format for TS, JSON, CSS; ignores as in design.md) and the `check` script; verify `npm run check` passes

## 2. Test harness

- [x] 2.1 Add `vitest.config.ts` (tests in `tests/unit/**/*.test.ts`, node environment by default) and the `test` script; verify `npm test` exits 0 with no tests
- [x] 2.2 Add `playwright.config.ts` (webServer build + preview on `http://localhost:4173/portfolio/`, projects `desktop` 1440×900 and `phone` 390×844) and the `test:e2e` script; verify `npm run test:e2e` starts the server and runs
- [x] 2.3 Add `tests/e2e/support/axe.ts` (`expectNoSeriousA11yViolations`) and a console-error / failed-request collector fixture in `tests/e2e/support/`
- [x] 2.4 Write `tests/e2e/smoke.spec.ts` covering the scenarios "Built page loads under /portfolio/", "Document basics", "No console errors" and "Axe scan on both viewports"; verify it passes on both projects

## 3. CI and docs

- [ ] 3.1 Add `.github/workflows/ci.yml` (triggers, paths-ignore, steps and permissions as in design.md; no deploy job); add `yaml` (exact-pinned) and `tests/unit/ci-workflow.test.ts` for "Push to main runs the gates" and "CI never deploys"; verify it passes, and with `actionlint` if available
- [x] 3.2 Add a "Development" section to `README.md`: Node 24 via nvm, `npm ci`, the six scripts and what each gate checks; verify the commands in it run as written

## 4. Gates

- [x] 4.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
