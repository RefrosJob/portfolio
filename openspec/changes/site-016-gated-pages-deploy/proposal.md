# SITE-016 — Gated GitHub Pages deploy from main

## Why

The user wants the latest version deployed once work is done and pushed (2026-12-06), with `main` as the integration branch and the go-live only after the whole site passes its checks. A deploy workflow on `main` does both: it publishes after every green CI run on `main`, but only while the repo variable `SITE_LIVE` is `true`, so nothing replaces the old site before the launch (SITE-017).

## What Changes

- `.github/workflows/deploy.yml`: runs when the CI workflow completes successfully for a push to `main`, and on manual dispatch. Its job runs only if `vars.SITE_LIVE == 'true'`. It checks out the commit CI tested, builds with `npm ci && npm run build`, uploads `dist/` with `actions/upload-pages-artifact` and deploys with `actions/deploy-pages` to the `github-pages` environment.
- Permissions are limited to `contents: read`, `pages: write` and `id-token: write`, with one concurrent deployment (`group: pages`).
- `README.md` documents how deploys work and how the launch switches them on.

Out of scope:
- Setting `SITE_LIVE` and the first deploy: SITE-017 (the user's step).
- Preview deployments for pull requests: GitHub Pages serves one site per repo.

## Capabilities

### New Capabilities
- `site-deploy`: when and how the built site is published to GitHub Pages.

### Modified Capabilities
None.

## Impact

- New `.github/workflows/deploy.yml`; `README.md` Deploy section.
- Tests: `tests/unit/workflows.test.ts` (parses the workflow YAML) with `yaml` as a dev dependency.

## Pipeline

- Task ID: SITE-016
- Epic: [[Epics/SITE]]
- Design: Not applicable — no visible UI (deploy mechanism, user decision 2026-12-06)
- Design docs: [[Epics/SITE]] (R12; Acceptance 10), [[Architecture/System-Design]] (Checks and delivery)
- Depends on: SITE-001
- Size: S
- Test suites: Vitest `tests/unit/workflows.test.ts`
