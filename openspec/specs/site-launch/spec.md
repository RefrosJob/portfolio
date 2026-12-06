# site-launch Specification

## Purpose
The checks around go-live: a readiness gate before the deploy is switched on, a live verification of the published site afterwards, and a launch and rollback procedure that works for this repository.

## Requirements

### Requirement: Launch readiness check
`npm run launch:check` SHALL build the site, run the browser suite and the Lighthouse gate, run the private-assets guard on `dist/`, confirm that `dist/` contains `index.html`, `og-image.png`, `favicon.svg` and `apple-touch-icon.png`, and fail if any check fails or if `dist/index.html` links to a local file missing from `dist/`.

#### Scenario: Complete build passes
- **WHEN** `findMissingFiles` runs on a fixture `dist` whose `index.html` links only to files it contains, including `/portfolio/`-prefixed URLs, hashed asset names, an `img` with `srcset`, the SITE-004 meta set (description, `og:type`, `og:image` as an absolute site URL, `og:image:width`, `twitter:card`) and the viewport meta
- **THEN** it returns no missing files

#### Scenario: Missing file fails
- **WHEN** `findMissingFiles` runs on a fixture `dist` whose `index.html` links to `/portfolio/resume.pdf`, which the fixture lacks
- **THEN** it returns `resume.pdf`, and `launch:check` would exit non-zero naming it

#### Scenario: Absolute site URL checked
- **WHEN** the fixture's `index.html` links to `https://refrosjob.github.io/portfolio/resume.pdf`, which the fixture lacks
- **THEN** it returns `resume.pdf`

#### Scenario: External links ignored
- **WHEN** the fixture's `index.html` also links to `https://github.com/RefrosJob` and `mailto:` and `#contact` URLs
- **THEN** none of them is reported missing

### Requirement: Live verification
`npm run test:live` SHALL check the published site at `https://refrosjob.github.io/portfolio/`: it loads with status 200 and the `h1` `Robert Efros`, the Open Graph image and icons return 200, each nav link reaches its section, and no request goes to a third-party host. It SHALL NOT run as part of `npm run test:e2e` or CI.

#### Scenario: Live smoke
- **WHEN** `npm run test:live` runs after a deploy
- **THEN** it passes only if all the listed checks pass on the live URL

#### Scenario: Not in the regular suites
- **WHEN** `npm run test:e2e` runs without `PW_LIVE` set
- **THEN** the `live` project doesn't exist and no test in `tests/live/` runs

### Requirement: Launch checklist
`docs/launch.md` SHALL list the launch steps in order, each with its exact command or settings path: confirm the integration state, run the readiness check, set `SITE_LIVE`, run the deploy, run the live check, and refresh the LinkedIn preview.

#### Scenario: Checklist complete
- **WHEN** `docs/launch.md` is read
- **THEN** it lists, in this order:
  1. confirm the integration state: `legacy` holds the old code; `main` holds the new history, through the branch switch or the release PR `dev → main`, whichever the user chose
  2. `npm run launch:check`
  3. set the repository variable `SITE_LIVE` to `true` (Settings → Secrets and variables → Actions → Variables)
  4. run the deploy (Actions → Deploy → Run workflow on `main`)
  5. after the run finishes, `npm run test:live`, retried once after 5 minutes before a failure counts
  6. refresh the URL in LinkedIn's Post Inspector

### Requirement: Working rollback
`docs/launch.md` SHALL give a rollback that restores the old site from the `gh-pages` branch, the way back to the new site, and a warning never to delete `gh-pages`.

#### Scenario: Rollback complete
- **WHEN** the rollback section of `docs/launch.md` is read
- **THEN** it says to:
  1. set `SITE_LIVE` to `false`
  2. switch Pages to *Deploy from a branch*, `gh-pages`, `/ (root)` (Settings → Pages → Build and deployment → Source), or run `gh api -X PUT repos/RefrosJob/portfolio/pages -f build_type=legacy -f "source[branch]=gh-pages" -f "source[path]=/"`
  3. wait for the Pages build and check the URL
- **AND** it says how to return (Source: *GitHub Actions*, `SITE_LIVE=true`, run the deploy) and never to delete the `gh-pages` branch
