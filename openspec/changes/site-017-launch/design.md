# Design

## Context

SITE-015 and SITE-018 make the page checks and Lighthouse permanent gates; SITE-016 adds the deploy gated by `SITE_LIVE`. GitHub Pages uses `build_type: workflow`; the live old site is the 2024-03-21 deployment from the `gh-pages` branch, which still exists. The `github-pages` environment allows deployments from `main` and `gh-pages`. The old site's workflow files on `legacy` have no `.yml` extension, and its last deploy isn't a re-runnable Actions run, so neither can restore it.

How `main` gets the new history is still open with the user (spec review F2 of SPEC-SITE-1, inbox 2026-12-06 00:51): a branch switch with `main` as the integration branch (this batch's reading, from the user's spec-pane answer), or `dev` as the base with one release PR `dev → main` merged by the secretary once SITE and RESUME are done. The checklist's first step covers both. Who flips `SITE_LIVE` doesn't change: it's a repository setting, so it's the user's. If the user wants the release fully automatic, they can set `SITE_LIVE=true` ahead of the release merge, and the merge then deploys by itself.

## Decisions

- **`scripts/launch-check.ts`** runs `npm run build`, `npm run test:e2e`, `npm run test:lighthouse` and the private-assets guard in sequence, then calls `findMissingFiles(distDir)` from `scripts/launch-files.ts`. That module parses `dist/index.html` and reads exactly: `href` of `<a>` and `<link>`; `src` of `img`, `script` and `source`; each URL in `srcset`; and `content` only of `meta[property="og:image"]` and `meta[name="twitter:image"]`. A URL is local when it has no scheme, or when it starts with `https://refrosjob.github.io/portfolio/` (that prefix is stripped); `mailto:`, `tel:`, `#…` and other hosts are skipped. It strips the `/portfolio/` base, query strings and fragments, and returns the files not present in `dist/`.
- **Unit test** `tests/unit/launch-check.test.ts` runs `findMissingFiles` on fixtures in `tests/unit/fixtures/launch-dist/` (a complete one and one missing `resume.pdf`).
- **Live project:** `playwright.config.ts` adds a `live` project (`baseURL` `https://refrosjob.github.io/portfolio/`, `testDir: tests/live`) only when `process.env.PW_LIVE === '1'`, and then sets no `webServer`. `test:live` is `PW_LIVE=1 playwright test --project live`. `test:e2e` stays as SITE-001 made it.
- **Rollback** through the Pages source, the only path that restores the old site in this repo. The `gh api` form is given for a quick rollback from the terminal.
- **Not automated:** the variable, the deploy, the Pages source and the Post Inspector. They need the user's account and touch the live URL.

## Risks / Trade-offs

- [The live check runs against a CDN that caches for a few minutes] → the checklist says to wait for the deploy run to finish and retry `test:live` once after 5 minutes.
- [Switching Pages back to the branch source rebuilds `gh-pages` with Jekyll] → the old site was served that way in 2024; the checklist says to wait for the Pages build and check the URL.
