# SITE-017 — Launch

## Why

The new site replaces the old one at `refrosjob.github.io/portfolio/`, the URL on LinkedIn, only when every section is done and the page passes its checks (user decision 2026-12-06). Launching means switching on the gated deploy and checking the live result, including the LinkedIn preview (Acceptance 10, 11).

## What Changes

- A launch-readiness check (`npm run launch:check`) that confirms, on the current `main` build, that everything required is in place:
  - the full browser suite and the Lighthouse gate pass
  - `dist/` has `index.html`, `og-image.png`, `favicon.svg` and `apple-touch-icon.png`
  - no résumé link points to a missing file
- A live smoke test (`npm run test:live`, a Playwright project against `https://refrosjob.github.io/portfolio/`), run by hand after the deploy. It checks the page loads and shows the new `h1`, then repeats the meta-tag, icon and anchor checks and the no-third-party-requests check on the live URL.
- `docs/launch.md`: the launch checklist the user follows:
  1. confirm the branch switch is done
  2. set `SITE_LIVE=true`
  3. run the deploy
  4. run `test:live`
  5. refresh LinkedIn's Post Inspector for the URL
  6. how to roll back (set `SITE_LIVE=false`, then redeploy the `legacy` branch through Pages, or re-run the last good deploy)

Out of scope:
- Setting the variable or deploying: the user does it (anything on `main` and the live URL is the user's, Full-Auto or not).
- Résumé buttons: epic RESUME (R7).

## Capabilities

### New Capabilities
- `site-launch`: readiness checks before go-live and the live verification after it.

### Modified Capabilities
None.

## Impact

- New `scripts/launch-check.ts`, `docs/launch.md`; a `live` project in `playwright.config.ts` (not part of `test:e2e`); `tests/live/live.spec.ts`; scripts `launch:check`, `test:live`.

## Pipeline

- Task ID: SITE-017
- Epic: [[Epics/SITE]]
- Design: Not applicable — no visible UI (launch procedure and checks)
- Design docs: [[Epics/SITE]] (R12, R14; Acceptance 10, 11, 12), [[Architecture/README]] (branch switch)
- Depends on: SITE-015, SITE-016
- Size: S
- Test suites: `npm run launch:check`; Playwright `tests/live/live.spec.ts` (manual, after deploy)
