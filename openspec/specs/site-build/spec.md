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
