# Design

## Context

Playwright's Chromium is already installed locally and in CI (SITE-001). The preview server's port comes from `PW_PORT` (SITE-019, default 4173). Lighthouse needs a Chrome binary and a URL.

## Decisions

- **Runner** `scripts/lighthouse.ts`: runs `npm run build`, then starts its own `vite preview` on `previewPort()` with `strictPort` (never reusing a server, as SITE-001 and SITE-019 don't: on a shared machine another worktree's preview could answer), fails with the port in the message if it is busy, stops the server when done, launches Playwright's Chromium through `chrome-launcher` (`chromePath` = `chromium.executablePath()`), runs Lighthouse 3 times with the mobile form factor and the four categories, then calls the pure module. Alternative (`@lhci/cli` with a server) rejected: no server needed for a gate.
- **Pure module** `scripts/lighthouse-score.ts`: `medianScores(runs)` and `checkThresholds(medians, thresholds)` with the thresholds as one exported constant. Unit-tested in `tests/unit/lighthouse-score.test.ts`.
- **CI:** one step after `npm run test:e2e`, only for `pull_request` (pushes to `main` already passed it on their PR).
- **AGENTS.md:** the repo copy gets the line in this task; the spec role mirrors it in the vault's canonical `Architecture/AGENTS.md`.

## Risks / Trade-offs

- [Performance varies on CI runners] → median of 3 runs; if the CI score flaps around 90 while local runs pass, the reconciler routes it to spec to adjust the run setup (throttling method, runs), never the threshold.
