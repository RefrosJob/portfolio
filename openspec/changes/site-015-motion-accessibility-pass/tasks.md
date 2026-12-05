# Tasks

## 1. Page checks

- [ ] 1.1 Check that every section block carries `hx-reveal` as in the frames (add any that are missing); write `tests/e2e/page-quality.spec.ts` for "Unsupported browsers show everything", "No running animations", "Full-page axe", "Keyboard reach", "Images described", "No horizontal scroll anywhere" and "Privacy scan"; fix what fails within the design; verify it passes on both projects

## 2. Lighthouse

- [ ] 2.1 Add `lighthouse` and `chrome-launcher` (exact-pinned), `scripts/lighthouse.ts` and the `test:lighthouse` script; verify it prints the four medians and passes the thresholds locally (results in the implementation report)
- [ ] 2.2 Add the Lighthouse step to `ci.yml` for pull requests; verify it runs on the task's pull request

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build`, `npm run test:e2e` and `npm run test:lighthouse`; all pass
