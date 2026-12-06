# Design

## Context

GitHub Pages for `RefrosJob/portfolio` uses `build_type: workflow`. The site live today is the old one, a 2024-03-21 deployment from the `gh-pages` branch. The `github-pages` environment has custom deployment branch policies `main` and `gh-pages`, so a deploy job may run from `main` (and a `workflow_dispatch` from any other branch is refused). The old site's code is kept in `legacy`; its workflow files there have no `.yml` extension and never run.

This batch follows the reading of the user's spec-pane answer (2026-12-06): `main` is the integration branch, the pipeline merges into it, and Pages deploys from it once `SITE_LIVE` is `true`. CI (`ci.yml`) runs on pushes to `main` only with the SPEC-SITE-1 amendment (PR #2), which must merge first. Under the other reading still open with the user (`dev` as the base, one release PR `dev → main` merged by the secretary, inbox 2026-12-06 00:51), this workflow is unchanged: the release merge is the push to `main` it follows.

## Decisions

- **`workflow_run` after CI**, not a second build on `push`: the deploy happens only when the gates passed for that commit. Docs-only pushes skip CI (paths-ignore), so they don't redeploy; that's correct, because the site didn't change.
- **Push events from this repository only:** `workflow_run`'s `branches` filter matches the *head branch* of the run, which a fork's pull request controls. The job condition therefore also requires `event == 'push'`, `head_branch == 'main'` and `head_repository.full_name == github.repository`.
- **Gate with a repository variable** (`SITE_LIVE`), set in the repo settings by the user. Alternative (an `if: false` committed and later removed) rejected: a code change to go live is slower and easier to get wrong.
- **Build again in the deploy job** (`npm ci`, `npm run build` on Node from `.nvmrc`) rather than passing CI's artifact between workflows: simpler, and the same commit gives the same output.
- **Steps:** `actions/checkout` (ref from `workflow_run.head_sha`, else the dispatched ref), `actions/setup-node`, `npm ci`, `npm run build`, `actions/configure-pages`, `actions/upload-pages-artifact` (path `dist`), `actions/deploy-pages`.
- **Test:** `tests/unit/workflows.test.ts` parses both workflows with `yaml` and asserts the spec's scenarios. It compares the `if` expression with the exact string in the spec (whitespace normalised), so an `||` slip can't pass, and evaluates that string over the spec's table of contexts with a tiny evaluator for `==`, `&&`, `||` and parentheses (or `expr-eval`-style hand code; no new dependency needed). It also requires `on.workflow_run.workflows` to contain `ci.yml`'s `name`, so a rename can't silently stop deploys.

## Risks / Trade-offs

- [SITE-001 is implemented before PR #2 merges, with `push` on `dev`] → "CI runs on push to main" fails, so the coupling can't break silently. The secretary rebases SITE-001 after PR #2 (Reviews/SPEC-SITE-1/r5-spec.md).
