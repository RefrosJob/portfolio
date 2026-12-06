# site-deploy Specification

## Purpose
When and how the built site is published to GitHub Pages: automatically after green CI for a push to `main` in this repository, and only once the site has been launched.

## Requirements

### Requirement: Deploy after green CI on main
The deploy workflow SHALL run only after the CI workflow completes successfully for a push to `main` in this repository (or when dispatched by hand), and SHALL deploy exactly the commit CI tested. A CI run for a pull request, including one from a fork whose branch is named `main`, SHALL never deploy.

#### Scenario: Trigger and commit
- **WHEN** the deploy workflow file is parsed
- **THEN** it triggers on `workflow_run` with `workflows` containing the `name` parsed from `ci.yml`, type `completed` and branch `main`, and on `workflow_dispatch`; and the checkout uses `github.event.workflow_run.head_sha` when present

#### Scenario: Only pushes from this repository deploy
- **WHEN** the deploy job's `if` condition is read, whitespace normalised
- **THEN** it equals exactly: `vars.SITE_LIVE == 'true' && (github.event_name == 'workflow_dispatch' || (github.event.workflow_run.conclusion == 'success' && github.event.workflow_run.event == 'push' && github.event.workflow_run.head_branch == 'main' && github.event.workflow_run.head_repository.full_name == github.repository))`

#### Scenario: CI runs on push to main
- **WHEN** `ci.yml` is parsed
- **THEN** its `push.branches` contains `main`, so the deploy has a CI run to follow

### Requirement: Gated by SITE_LIVE
The deploy job SHALL run only when the repository variable `SITE_LIVE` is `true`. Otherwise it SHALL be skipped, leaving the currently published site untouched.

#### Scenario: Gate in the job condition
- **WHEN** the exact condition above is evaluated (by a small evaluator in the test) for: a fork pull request's CI run whose branch is `main`; a push to `main` with `SITE_LIVE` `false`; a push to `main` with `SITE_LIVE` `true`; a failed CI run for a push to `main`; a dispatch with `SITE_LIVE` `true`; a dispatch with `SITE_LIVE` `false`
- **THEN** it is true only for the push with `SITE_LIVE` `true` and the dispatch with `SITE_LIVE` `true`

### Requirement: Least privilege and single deployment
The workflow SHALL request only `contents: read`, `pages: write` and `id-token: write`, deploy to the `github-pages` environment, and allow one deployment at a time.

#### Scenario: Permissions and concurrency
- **WHEN** the workflow file is parsed
- **THEN** its permissions are exactly those three, its environment is `github-pages`, and its concurrency group is `pages`

#### Scenario: CI still never deploys
- **WHEN** `ci.yml` is parsed
- **THEN** it uses no Pages action and has no `pages: write` permission
