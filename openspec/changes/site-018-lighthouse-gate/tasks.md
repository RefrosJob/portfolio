# Tasks

## 1. Scores

- [ ] 1.1 Implement `scripts/lighthouse-score.ts` and `tests/unit/lighthouse-score.test.ts` for "Median per category", "Below a threshold fails" and "At the thresholds passes"; verify it passes

## 2. Runner and wiring

- [ ] 2.1 Add `lighthouse` and `chrome-launcher` (exact-pinned), `scripts/lighthouse.ts` and the `test:lighthouse` script; verify "Gate on the real build" and, with a dummy server on the port, "Busy port fails" locally (the four medians in the implementation report), fixing what falls short within the design
- [ ] 2.2 Add the CI step and the AGENTS.md gate line for "Wired in"; extend `tests/unit/ci-workflow.test.ts` to assert the step runs `npm run test:lighthouse` on `pull_request` after `npm run test:e2e`; verify it passes (the step going green on the pull request is checked by the secretary before merge)

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build`, `npm run test:e2e` and `npm run test:lighthouse`; all pass
