# Design

## Context

GitHub Pages for `RefrosJob/portfolio` uses `build_type: workflow`. The old site's deploy workflows lived on the old `main` and leave with the branch switch (old code kept in `legacy`). After the switch, `main` holds the new history and is the integration branch; CI (`ci.yml`, SITE-001 as amended) runs on pushes to `main`.

## Decisions

- **`workflow_run` after CI**, not a second build on `push`: the deploy happens only when the gates passed for that commit. Docs-only pushes skip CI (paths-ignore), so they don't redeploy. That's correct, because the site didn't change.
- **Gate with a repository variable** (`SITE_LIVE`): set in the repo settings by the user at launch. Alternative (an `if: false` committed and later removed) rejected: a code change to go live is slower and easier to get wrong.
- **Build again in the deploy job** (`npm ci`, `npm run build` on Node from `.nvmrc`) rather than passing CI's artifact between workflows: simpler, and the same commit gives the same output.
- **Steps:** `actions/checkout` (ref from `workflow_run.head_sha`), `actions/setup-node`, `npm ci`, `npm run build`, `actions/configure-pages`, `actions/upload-pages-artifact` (path `dist`), `actions/deploy-pages`.
- **Test:** `tests/unit/workflows.test.ts` parses both workflows with `yaml` and asserts the spec's scenarios.

## Risks / Trade-offs

- [The `github-pages` environment's branch rules exclude `main`] → main is the default branch, so the default rules allow it. SITE-017's checklist verifies it.
