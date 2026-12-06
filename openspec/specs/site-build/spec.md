# site-build Specification

## Purpose
How the portfolio is built into a static page served under `/portfolio/`, and the checks every change must pass before it merges.

## Requirements

### Requirement: Static build under the base path
The build SHALL produce a self-contained static site in `dist/` whose page and assets resolve under the path `/portfolio/`, so it can be served from `https://refrosjob.github.io/portfolio/` without a server.

#### Scenario: Built page loads under /portfolio/
- **WHEN** the built site is served and a browser opens `/portfolio/`
- **THEN** the response is 200, and every script and stylesheet the page references loads with status 200 from a path under `/portfolio/`

#### Scenario: Document basics
- **WHEN** the built page is opened
- **THEN** `<html>` has `lang="en"`, the page has a responsive viewport meta tag, and the document title is exactly `Robert Efros · Full-stack engineer`

### Requirement: Clean page load
The built page SHALL load without console errors or failed requests.

#### Scenario: No console errors
- **WHEN** the built page is opened at 1440×900 and at 390×844
- **THEN** no console message of type `error` is logged and no request fails or returns a status of 400 or higher

### Requirement: Accessibility check in the browser tests
Every browser test run SHALL include an axe accessibility scan of the page, and a serious or critical finding SHALL fail the run.

#### Scenario: Axe scan on both viewports
- **WHEN** the browser tests run against the built page at 1440×900 and at 390×844
- **THEN** an axe scan runs on each and reports no violation with impact `serious` or `critical`

### Requirement: Merge gates in CI
Every pull request to `main` (or `dev` while it exists), and every push to `main`, SHALL run the repo gates (lint and format check, type check, unit tests, build, browser tests) in GitHub Actions, and a failing gate SHALL fail the run. Changes that touch only documentation, OpenSpec files or agent configuration SHALL not start the run.

#### Scenario: Pull request with code runs the gates
- **WHEN** a pull request to `main` or `dev` changes a file under `src/`
- **THEN** the CI workflow runs check, unit tests, build and browser tests, and reports failure if any of them fails

#### Scenario: Push to main runs the gates
- **WHEN** `ci.yml` is parsed
- **THEN** it triggers on `push` to `main` and on `pull_request` to `main` and `dev`, with the same `paths-ignore` list on both, and its job runs check, unit tests, build and browser tests

#### Scenario: Docs-only pull request skips CI
- **WHEN** a pull request changes only files under `openspec/`, `.claude/`, `.agents/` or Markdown files
- **THEN** the CI workflow does not start

#### Scenario: CI never deploys
- **WHEN** the CI workflow runs
- **THEN** it has no job that deploys, publishes to GitHub Pages or pushes to any branch

### Requirement: Type check covers the build scripts
`npm run check` SHALL type-check every TypeScript file in the repo outside `node_modules` and the build output: the page code in `src` and `resume` (the print page's browser code from RESUME-001 (now RESUME-006, part 2)), the build scripts in `scripts`, the tests and the root `*.config.ts` files. The page code SHALL be checked without Node's type definitions, so that a use of a Node global or module in `src` or `resume` fails the check. The scripts, tests and configs SHALL be checked with them, and with `.ts` import specifiers allowed, because the scripts run directly under Node.

#### Scenario: Config coverage
- **WHEN** the unit test reads `tsconfig.json` and `tsconfig.node.json`
- **THEN** `tsconfig.json` includes `src` and `resume` and nothing else, its `types` does not contain `node`, and it does not set `allowImportingTsExtensions`
- **AND** `tsconfig.node.json` includes `scripts`, `tests` and `*.config.ts`, its `types` contains `node` and `vite/client`, and it sets `allowImportingTsExtensions` to `true`
- **AND** apart from `types` and `allowImportingTsExtensions`, the two configs' `compilerOptions` are equal
- **AND** the `check` script in `package.json` runs `tsc --noEmit` once for each of the two configs

#### Scenario: Browser config rejects a Node global
- **WHEN** the unit test runs `tsc --noEmit` with `tsconfig.json`'s options over a fixture whose only line is `export const home = process.env.HOME;`
- **THEN** `tsc` exits non-zero, and its output contains `TS2580` or `TS2591` and the name `process`
- **AND** the same run over a fixture whose only line is `export const title = document.title;` exits zero

#### Scenario: Type error in a build script fails the check
- **WHEN** a correctly formatted line `const n: number = 'x';` is added to `scripts/sync-design-system.ts` and `npm run check` runs
- **THEN** Biome passes, and `tsc` fails with `TS2322` in `scripts/sync-design-system.ts`

#### Scenario: Clean repo passes
- **WHEN** `npm run check` runs on the branch with no deliberate errors
- **THEN** it passes, including `scripts/design-system/generate.ts` with its `.ts` import specifiers

### Requirement: Configurable preview port
The preview server and the browser tests SHALL use the port given in the environment variable `PW_PORT`, and port `4173` when it is unset. Both SHALL read it from one helper so they can't disagree. The preview SHALL keep failing on a busy port rather than moving to another one.

#### Scenario: Default port
- **WHEN** the shared helper runs with `PW_PORT` unset
- **THEN** it returns 4173, and the base URL is `http://localhost:4173/portfolio/`

#### Scenario: Chosen port
- **WHEN** the shared helper runs with `PW_PORT=4999`
- **THEN** it returns 4999, and the base URL is `http://localhost:4999/portfolio/`

#### Scenario: Invalid port
- **WHEN** `PW_PORT` is `abc` or `70000`
- **THEN** the helper throws an error naming `PW_PORT` and the value

#### Scenario: Two runs at once
- **WHEN** `PW_PORT=4174 npm run test:e2e` and `PW_PORT=4175 npm run test:e2e` run at the same time in two worktrees on one machine
- **THEN** both pass

### Requirement: Axe scans wait only for time-based animations
The browser tests' axe helper SHALL wait for every finite animation on a document timeline to finish before scanning, and SHALL NOT wait for animations on a scroll or view timeline, which only finish when their element is scrolled into view (SITE-007 PR review, F1).

#### Scenario: Scroll-driven animation does not hold the scan
- **WHEN** the helper runs on a page with an element below the fold that has a one-iteration animation with `animation-timeline: view()`, without reduced motion
- **THEN** the helper finishes its scan within 5 seconds without scrolling the page

#### Scenario: Time-based animation is still awaited
- **WHEN** the helper runs on a page with a 600ms one-iteration opacity animation on a document timeline that has just started
- **THEN** the scan starts only after that animation has finished
