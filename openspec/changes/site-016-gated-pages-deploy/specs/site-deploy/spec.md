# Spec Delta

## Purpose
When and how the built site is published to GitHub Pages: automatically from `main` after green CI, and only once the site has been launched.

## ADDED Requirements

### Requirement: Deploy after green CI on main
The deploy workflow SHALL run only after the CI workflow completes successfully for a push to `main` (or when dispatched by hand), and SHALL deploy exactly the commit CI tested.

#### Scenario: Trigger and commit
- **WHEN** the deploy workflow file is parsed
- **THEN** it triggers on `workflow_run` of the CI workflow with type `completed` and branch `main`, and on `workflow_dispatch`; the job requires `github.event.workflow_run.conclusion == 'success'` for the `workflow_run` trigger; and the checkout uses `github.event.workflow_run.head_sha` when present

### Requirement: Gated by SITE_LIVE
The deploy job SHALL run only when the repository variable `SITE_LIVE` is `true`. Otherwise it SHALL be skipped, leaving the currently published site untouched.

#### Scenario: Gate in the job condition
- **WHEN** the deploy job's `if` condition is read
- **THEN** it requires `vars.SITE_LIVE == 'true'`

### Requirement: Least privilege and single deployment
The workflow SHALL request only `contents: read`, `pages: write` and `id-token: write`, deploy to the `github-pages` environment, and allow one deployment at a time.

#### Scenario: Permissions and concurrency
- **WHEN** the workflow file is parsed
- **THEN** its permissions are exactly those three, its environment is `github-pages`, and its concurrency group is `pages`

#### Scenario: CI still never deploys
- **WHEN** `ci.yml` is parsed
- **THEN** it uses no Pages action and has no `pages: write` permission
