# SITE-022 — Build tooling, preview port and gated deploy

## Why

The build and deploy tooling that the rest of SITE stands on, in one task: the type check covers the build scripts (with Node types kept out of the page code), the preview port is configurable so parallel browser-test runs on one machine do not collide, and the Pages deploy workflow exists but stays switched off until launch. None of it depends on the page's sections, so it can be implemented while they are built.

This change consolidates SITE-020, SITE-019, SITE-016 (PC-004, user request 2026-12-06). Their full content is carried over unchanged, one part each, in the order they are implemented. A reference to an old ID says where that work lives now.

| Part | Was | Title |
|---|---|---|
| 1 | SITE-020 (`site-020-typecheck-build-scripts`) | Type-check the build scripts |
| 2 | SITE-019 (`site-019-configurable-preview-port`) | Configurable preview port for browser tests |
| 3 | SITE-016 (`site-016-gated-pages-deploy`) | Gated GitHub Pages deploy from main |

### Part 1 · Type-check the build scripts (was SITE-020)

`npm run check` runs `tsc --noEmit` over `src`, `tests` and `*.config.ts` only. The build-time Node scripts in `scripts/` are linted by Biome but never type-checked: `generate.ts` and `sync-design-system.ts` (SITE-002) are outside the check, and the pure modules are checked only because a test imports them (SITE-002 r1 reconciled, F2). More Node scripts are coming: the résumé PDF and privacy guard (RESUME-001 (now RESUME-006, part 2)–003), the privacy scan (SITE-015 (now SITE-024, part 2)), the launch checks (SITE-017 (now SITE-024, part 4)), Lighthouse (SITE-018 (now SITE-024, part 3)) and the preview port (SITE-019 (part 2 of this change)). Without this task their type errors would surface only at run time, and for the privacy guard possibly not at all. Checking them needs Node's type definitions, which the repo does not have yet.

### Part 2 · Configurable preview port for browser tests (was SITE-019)

The browser tests serve the build on a fixed port, 4173 (SITE-001). The pipeline runs two reviewers, and sometimes several implementers, on one machine at once, and their runs collide: the second fails to start ("port already used") or loses its server when the first stops (SITE-001 r1 reconciled, F1). A port chosen per run fixes it.

### Part 3 · Gated GitHub Pages deploy from main (was SITE-016)

The user wants the latest version deployed once work is done and pushed (2026-12-06), and the go-live only after the whole site passes its checks. A deploy workflow on `main` does both: it publishes after every green CI run for a push to `main`, but only while the repo variable `SITE_LIVE` is `true`, so nothing replaces the old site before the launch (SITE-017 (now SITE-024, part 4)).

## What Changes

### Part 1 · Type-check the build scripts (was SITE-020)

- Add `@types/node` as an exact-pinned dev dependency (24.x, matching the Node 24 engine).
- Split the type check into two configs. `tsconfig.json` covers `src` and `resume` (the print page from RESUME-001 (now RESUME-006, part 2)): browser code, no Node types. A new `tsconfig.node.json` covers `scripts`, `tests` and `*.config.ts` with Node types. `npm run check` runs both.
- Fix any type errors the new check finds in existing scripts, without changing what they do.
- Unit tests pin the two configs' coverage and prove that a Node global in page code fails the compiler.

Out of scope:
- The SITE-002 review's minor sync-script findings (relative `SOURCE.md` path, the `unknown` version fallback, the `url()` and `@import` guards). SITE-002 has merged; they are recorded in `Reviews/SITE-002/r1-reconciled.md` and the merged PR's notes, and become work only if the user asks.
- New scripts or new checks: SITE-018 (now SITE-024, part 3)/019 and RESUME add their own scripts, and this check then covers them.
- CI: `ci.yml` already runs `npm run check`, so nothing changes there.

### Part 2 · Configurable preview port for browser tests (was SITE-019)

- An environment variable `PW_PORT` (default `4173`) sets the port of `vite preview` and the browser tests' base URL together.
- `AGENTS.md` tells parallel runs on one machine to pick distinct ports.

Out of scope:
- Picking a free port automatically: an explicit port is easier to debug and to reuse.
- CI: one run per job, the default stays.

### Part 3 · Gated GitHub Pages deploy from main (was SITE-016)

- `.github/workflows/deploy.yml`: runs when the CI workflow completes successfully for a **push** to `main` in this repository, and on manual dispatch. Its job runs only if `vars.SITE_LIVE == 'true'`. It checks out the commit CI tested, builds with `npm ci && npm run build`, uploads `dist/` with `actions/upload-pages-artifact` and deploys with `actions/deploy-pages` to the `github-pages` environment.
- Runs from fork pull requests, or from pull requests at all, never deploy, even when their branch is named `main`.
- Permissions are limited to `contents: read`, `pages: write` and `id-token: write`, with one concurrent deployment (`group: pages`).
- `README.md` documents how deploys work and how the launch switches them on.

Out of scope:
- Setting `SITE_LIVE` and the first deploy: SITE-017 (now SITE-024, part 4) (the user's step).
- Preview deployments for pull requests: GitHub Pages serves one site per repo.

## Capabilities

### New Capabilities
- `site-deploy`: when and how the built site is published to GitHub Pages. (part 3)

### Modified Capabilities
- `site-build`: adds a requirement that the type check covers the build scripts and keeps Node types out of the page code. (part 1)
- `site-build`: adds a requirement for the configurable preview port. (part 2)

## Impact

### Part 1 · Type-check the build scripts (was SITE-020)

- `package.json` (`@types/node`, the `check` script), `package-lock.json`, `tsconfig.json`, new `tsconfig.node.json`, `AGENTS.md` (gate line), possibly type-only fixes in `scripts/`.
- Tests: `tests/unit/tsconfig.test.ts`, fixtures `tests/unit/fixtures/tsconfig/node-global.ts` and `browser-only.ts`.
- SITE-019 (part 2 of this change) now depends on this task. Its `process.env` helper in `scripts/` and the configs that import it are typed by `tsconfig.node.json`, so it never needs `node` in `tsconfig.json`.

### Part 2 · Configurable preview port for browser tests (was SITE-019)

- `vite.config.ts` (`preview.port`), `playwright.config.ts` (`baseURL`, `webServer.url`), the `preview` script (drops the fixed `--port`), `AGENTS.md`. Node types come from SITE-020 (part 1 of this change)'s `tsconfig.node.json`, which covers `scripts/` and `*.config.ts`; never add `node` to `tsconfig.json`.
- Tests: `tests/unit/preview-port.test.ts`.

### Part 3 · Gated GitHub Pages deploy from main (was SITE-016)

- New `.github/workflows/deploy.yml`; `README.md` Deploy section.
- Tests: `tests/unit/workflows.test.ts` (parses both workflow files) with `yaml` as a dev dependency (already added by SITE-001's `ci-workflow` test once PR #2 is merged; reuse it).

## Pipeline

- Task ID: SITE-022
- Epic: [[Epics/SITE]]
- Design:
  - Part 1: Not applicable — no visible UI (toolchain)
  - Part 2: Not applicable — no visible UI (test tooling)
  - Part 3: Not applicable — no visible UI (deploy mechanism, user decision 2026-12-06)
- Design docs:
  - Part 1: Reviews/SITE-002/r1-reconciled.md (F2), [[Architecture/README]] (stack and gates), [[Architecture/Features/SITE]]
  - Part 2: Reviews/SITE-001/r1-reconciled.md (F1), [[Architecture/README]] (stack and gates)
  - Part 3: [[Epics/SITE]] (R12; Acceptance 10), [[Architecture/System-Design]] (Checks and delivery)
- Depends on: SITE-001, SITE-002
- Size: M
- Split: Separate from SITE-023 and SITE-024 because it touches only tooling and CI, depends on nothing still open, and SITE-024's Lighthouse runner needs its `PW_PORT` helper and Node types.
- Test suites:
  - Part 1: Vitest `tests/unit/tsconfig.test.ts` (config coverage; browser config rejects a Node global); `npm run check` with a deliberate type error in a script, verified by hand
  - Part 2: Vitest `tests/unit/preview-port.test.ts`; Playwright run with `PW_PORT` set
  - Part 3: Vitest `tests/unit/workflows.test.ts`
