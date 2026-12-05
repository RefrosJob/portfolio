# Design

## Context

Greenfield: the repo has `README.md`, `openspec/` and agent skills. The page will be static HTML and CSS; JavaScript is needed only for the phone menu (SITE-006) and the landing's pointer position (later batch). The hosting is GitHub Pages under the project path `/portfolio/`, so every URL must respect that base. The machine runs WSL2 with mirrored networking: a connect to a closed `127.0.0.1` port hangs, so readiness checks use `localhost`.

## Goals / Non-Goals

**Goals:**
- One command per gate, the same locally and in CI.
- Browser tests run against the production build (not the dev server), so base-path and asset bugs show up in tests.

**Non-Goals:**
- No deploy job, no Pages configuration (later deploy task).
- No component or page code beyond an empty entry.

## Decisions

- **Vite 8, vanilla TypeScript, no framework.** Decided by the user (2026-12-05). `vite.config.ts` sets `base: '/portfolio/'` and the default `dist/` output. Alternative (plain files, no bundler) rejected: no hashing or minification. Preact rejected: ships JS a mostly static page doesn't need.
- **npm** with a committed `package-lock.json`; `.nvmrc` = `24`; `engines.node` = `>=24`. CI uses `actions/setup-node` with `node-version-file: .nvmrc` and the npm cache. (The old site's bun lockfile is not carried over.)
- **TypeScript** `strict`, `noEmit`, `erasableSyntaxOnly` (so Node 24 can run `.ts` build scripts directly with type stripping in SITE-002), `moduleResolution: bundler`. The type check is `tsc --noEmit`.
- **Biome** for lint and format of TS, JSON and CSS (`biome check .`). It ignores `dist/`, `node_modules/`, `playwright-report/`, `test-results/` and generated files under `src/styles/generated/` (used from SITE-002).
- **Scripts:**
  - `dev`: `vite`
  - `build`: `vite build`
  - `preview`: `vite preview --port 4173 --strictPort`
  - `check`: `biome check . && tsc --noEmit`
  - `test`: `vitest run --passWithNoTests`
  - `test:e2e`: `playwright test`
- **Vitest** with the `jsdom` environment available per file (`// @vitest-environment jsdom`), default `node`; tests in `tests/unit/**/*.test.ts`.
- **Playwright**: `webServer` runs `npm run build && npm run preview` and waits on `http://localhost:4173/portfolio/`; `baseURL` is that URL. Two projects on Chromium: `desktop` (1440×900) and `phone` (390×844, `isMobile`, `hasTouch`). Tests in `tests/e2e/`. `tests/e2e/support/axe.ts` exports `expectNoSeriousA11yViolations(page)` (AxeBuilder; fails on impact `serious` or `critical` and prints the violations). `tests/e2e/support/` will also hold a console-error collector fixture that every later spec reuses.
- **CI** `.github/workflows/ci.yml`: `on: pull_request` (branches `main`, `dev`) and `push` (branch `main`), both with `paths-ignore: ['openspec/**', '**/*.md', '.claude/**', '.agents/**']`. One job on `ubuntu-latest`: checkout, setup-node, `npm ci`, `npm run check`, `npm test`, `npx playwright install --with-deps chromium`, `npm run test:e2e` (which builds). It uploads the Playwright report as an artifact on failure. Permissions `contents: read`. Doc-only PRs skipping CI matches the pipeline rule that non-code spec PRs merge without CI.

## Risks / Trade-offs

- [Tool versions move fast] → pin exact versions in `package.json` (no `^`) so CI and local runs match; upgrades are their own task.
- [Axe on an almost empty page reports moderate findings such as no `main` landmark or no `h1`] → only `serious` and `critical` fail; later tasks add the landmarks and the `h1`.
- [Node is not on the default PATH for pipeline agents] → `AGENTS.md` says to use nvm's Node 24 (`source ~/.nvm/nvm.sh && nvm use`).
