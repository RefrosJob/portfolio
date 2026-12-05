# Design

## Context

SITE-015 makes the browser suite and Lighthouse permanent gates; SITE-016 adds the deploy gated by `SITE_LIVE`. The user does the branch switch (Architecture/README.md) and owns the launch. This task gives them a safe, checkable procedure.

## Decisions

- **`scripts/launch-check.ts`** runs the steps in sequence through `npm run` (build, test:e2e, test:lighthouse), then inspects `dist/`. It parses `dist/index.html` for local `href`/`src` values and checks each file exists.
- **Live project:** `playwright.config.ts` gets a `live` project with `baseURL` `https://refrosjob.github.io/portfolio/` and `testDir: tests/live`. The other projects exclude `tests/live`. `test:live` is `playwright test --project live`.
- **Rollback:** set `SITE_LIVE=false` (stops further deploys). To restore the old page, dispatch a Pages deploy of the `legacy` branch's build or re-run the last good deploy run. The checklist spells out both.
- **Not automated:** the variable, the deploy and the Post Inspector. They need the user's account and touch the live URL.

## Risks / Trade-offs

- [The live check runs against a CDN that caches for a few minutes] → the checklist says to wait for the deploy run to finish and retry `test:live` once after 5 minutes before treating a failure as real.
