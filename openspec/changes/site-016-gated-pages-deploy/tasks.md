# Tasks

## 1. Workflow

- [ ] 1.1 Add `.github/workflows/deploy.yml` as in design.md; verify with `actionlint` if available
- [ ] 1.2 Add `tests/unit/workflows.test.ts` for "Trigger and commit", "Only pushes from this repository deploy", "CI runs on push to main", "Gate in the job condition", "Permissions and concurrency" and "CI still never deploys" (add `yaml`, exact-pinned, if it isn't there yet); verify it passes
- [ ] 1.3 Add a "Deploy" section to `README.md` (deploys after green CI for pushes to `main` while `SITE_LIVE` is `true`; launch in SITE-017); verify it matches the workflow

## 2. Gates

- [ ] 2.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
