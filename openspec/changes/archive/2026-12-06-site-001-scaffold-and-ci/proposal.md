# SITE-001 — Scaffold, test harness and CI

## Why

The new portfolio (epic SITE, design rev 6 approved) has no code yet: the repo holds only the README and OpenSpec. Every later SITE task needs the same base: a static build served under `/portfolio/`, the repo gates, a browser test harness with an accessibility check, and CI that runs them on every pull request to the integration branch (`main`; `dev` while it exists).

## What Changes

- An npm project on Node 24 with Vite (vanilla TypeScript, no UI framework) that builds one static page to `dist/` for the base path `/portfolio/`.
- A minimal `index.html` (language, viewport, final `<title>`) and an empty TypeScript entry. Visible content comes in later tasks.
- Repo gates as npm scripts: `check` (Biome lint and format check, TypeScript type check), `test` (Vitest), `build`, `test:e2e` (Playwright against the built site, desktop 1440×900 and phone 390×844, with axe).
- A smoke browser test: the built page loads at `/portfolio/` with no console errors and no serious or critical axe findings.
- A GitHub Actions workflow `ci.yml` that runs the gates on pull requests to `main` (and to `dev` while it still exists) and on pushes to `main`, and skips changes that touch only docs and agent configuration.
- A "Development" section in `README.md` (Node version, scripts).

Out of scope:
- Design tokens and the `hx-*` component layer: SITE-002.
- Fonts: SITE-003. Meta description and link preview: SITE-004.
- Page structure, nav, sections: SITE-005 and SITE-006.
- Deploying to GitHub Pages (a gated deploy workflow on `main`) and the launch: tasks in SITE batch 2. This change adds no deploy job.

## Capabilities

### New Capabilities
- `site-build`: how the site is built, served under its base path, and checked before it can merge.

### Modified Capabilities
None.

## Impact

- New files: `package.json`, `package-lock.json`, `.nvmrc`, `vite.config.ts`, `tsconfig.json`, `biome.json`, `vitest.config.ts`, `playwright.config.ts`, `index.html`, `src/main.ts`, `tests/e2e/smoke.spec.ts`, `tests/e2e/support/axe.ts`, `.github/workflows/ci.yml`, `.gitignore`.
- `README.md` gains a Development section.
- New dev dependencies: vite, typescript, @biomejs/biome, vitest, jsdom, @playwright/test, @axe-core/playwright.
- GitHub: the first workflow of the new site in `RefrosJob/portfolio`. `main` is the integration branch (user decision 2026-12-06); the old site's workflows leave `main` when it is reset to the new history (branch switch, done by the user).

## Pipeline

- Task ID: SITE-001
- Epic: [[Epics/SITE]]
- Design: Not applicable — no visible UI; the `<title>` text is from SITE rev 6, *Link preview* frame (Q-026).
- Design docs: [[Features/SITE/page-shell]] (Link preview, Accessibility), [[Epics/SITE]] (R12 Deploy, Acceptance 6 and 9)
- Depends on: none
- Size: M
- Test suites: Playwright `tests/e2e/smoke.spec.ts` (desktop and phone projects); Vitest `tests/unit/ci-workflow.test.ts`; CI workflow run on the task's pull request.
