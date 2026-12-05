# SITE-017 — Launch

## Why

The new site replaces the old one at `refrosjob.github.io/portfolio/`, the URL on LinkedIn, only when every section is done and the page passes its checks (user decision 2026-12-06). Launching means switching on the gated deploy and checking the live result, including the LinkedIn preview (Acceptance 10, 11), with a rollback that works for this repo.

## What Changes

- A launch-readiness check (`npm run launch:check`) on the current build:
  - the browser suite and the Lighthouse gate pass
  - `dist/` has `index.html`, `og-image.png`, `favicon.svg` and `apple-touch-icon.png`
  - every local link and asset in `dist/index.html` exists, so no résumé link points to a missing file
  - the private-assets guard runs on `dist/`
- A live smoke test (`npm run test:live`) against `https://refrosjob.github.io/portfolio/`, run by hand after the deploy. It checks the page loads and shows the new `h1`, then repeats the meta-tag, icon and anchor checks and the no-third-party-requests check on the live URL.
- `docs/launch.md`: the launch checklist the user follows:
  1. confirm the integration state (see design.md)
  2. run `npm run launch:check`
  3. set `SITE_LIVE=true`
  4. run the deploy
  5. run `npm run test:live`
  6. refresh LinkedIn's Post Inspector for the URL
  7. rollback: set `SITE_LIVE=false` and switch Pages back to the `gh-pages` branch, which still holds the old site; never delete that branch

Out of scope:
- Setting the variable, deploying or changing Pages settings: the user does it (repository settings and the live URL are the user's, Full-Auto or not).
- Résumé buttons: epic RESUME (R7).

## Capabilities

### New Capabilities
- `site-launch`: readiness checks before go-live, the live verification after it, and the launch and rollback procedure.

### Modified Capabilities
None.

## Impact

- New `scripts/launch-check.ts` (with a pure `findMissingFiles` module), `docs/launch.md`, `tests/live/live.spec.ts`, `tests/unit/launch-check.test.ts` with a fixture `dist`; a `live` project in `playwright.config.ts`, present only when `PW_LIVE=1`; scripts `launch:check`, `test:live`.

## Pipeline

- Task ID: SITE-017
- Epic: [[Epics/SITE]]
- Design: Not applicable — no visible UI (launch procedure and checks)
- Design docs: [[Epics/SITE]] (R12, R14; Acceptance 10, 11, 12), [[Architecture/README]] (branch switch)
- Depends on: SITE-004, SITE-015, SITE-016, SITE-018
- Size: S
- Test suites: Vitest `tests/unit/launch-check.test.ts`; `npm run launch:check`; Playwright `tests/live/live.spec.ts` (manual, after deploy)
