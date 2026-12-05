# Spec Delta

## Purpose
The checks around go-live: a readiness gate before the deploy is switched on, and a live verification of the published site afterwards.

## ADDED Requirements

### Requirement: Launch readiness check
`npm run launch:check` SHALL build the site, run the browser suite and the Lighthouse gate, confirm that `dist/` contains `index.html`, `og-image.png`, `favicon.svg` and `apple-touch-icon.png`, and fail if any check fails or if the page links to a file missing from `dist/`.

#### Scenario: Readiness passes on a complete build
- **WHEN** `npm run launch:check` runs on a build where every check passes
- **THEN** it exits 0 and prints each check as passed

#### Scenario: Missing file fails
- **WHEN** a page link points to `resume.pdf` and `dist/resume.pdf` doesn't exist
- **THEN** the check exits non-zero and names the missing file

### Requirement: Live verification
`npm run test:live` SHALL check the published site at `https://refrosjob.github.io/portfolio/`: it loads with status 200 and the `h1` `Robert Efros`, the Open Graph image and icons return 200, each nav link reaches its section, and no request goes to a third-party host. It SHALL NOT run as part of `npm run test:e2e` or CI.

#### Scenario: Live smoke
- **WHEN** `npm run test:live` runs after a deploy
- **THEN** it passes only if all the listed checks pass on the live URL

#### Scenario: Not in the regular suites
- **WHEN** `npm run test:e2e` runs
- **THEN** no test in `tests/live/` runs

### Requirement: Launch checklist
`docs/launch.md` SHALL list, in order: confirm the branch switch (`legacy` holds the old site, `main` the new history), run `npm run launch:check`, set the repository variable `SITE_LIVE` to `true`, run the deploy workflow, run `npm run test:live`, refresh the URL in LinkedIn's Post Inspector, and the rollback steps.

#### Scenario: Checklist complete
- **WHEN** `docs/launch.md` is read
- **THEN** it contains each step above in that order, with the exact commands or settings paths, and a rollback section
