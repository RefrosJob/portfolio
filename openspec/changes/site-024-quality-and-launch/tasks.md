# Tasks

## 1. Part 1 · No dead menu button without JavaScript (was SITE-021)

- [ ] 1.1 Add the `@media (scripting: none)` rule to `src/styles/page.css` (design.md); verify `npm run check` passes
- [ ] 1.2 Write `tests/e2e/menu-no-js.spec.ts` for "Phone without JavaScript", "Phone with JavaScript is unchanged", "Deep link without JavaScript" and "Desktop without JavaScript"; verify it passes on both projects. If "Phone without JavaScript" fails because the media feature does not match under Playwright, switch to the design's fallback, record it under Deviations with the failing output, and verify again
- [ ] 1.3 Verify SITE-006's menu tests still pass unchanged

## 2. Part 2 · Motion and accessibility pass (was SITE-015)

- [ ] 2.1 Write `tests/e2e/page-quality.spec.ts` for "Every block reveals", "Reveals end visible", "Visible without the animation", "No running animations", "Full-page axe", "Keyboard reach", "Images described" and "No horizontal scroll anywhere"; fix what fails within the design; verify it passes on both projects
- [ ] 2.2 Add "Targets are large enough"; fix small targets without visible change, starting with the nav brand and the footer "Back to top ↑" (design.md, Known failures); put any that need a visible change in the test's exemption list (comment citing the question) and list them in the implementation report for design; verify it passes on the phone project
- [ ] 2.3 Add "Privacy scan" and "Approved copy passes" with the spec's patterns; verify both pass, and that a temporary `+372 5555 5555` in the footer makes "Privacy scan" fail (then remove it)

## 3. Part 3 · Lighthouse gate (was SITE-018)

- [ ] 3.1 Implement `scripts/lighthouse-score.ts` and `tests/unit/lighthouse-score.test.ts` for "Median per category", "Below a threshold fails" and "At the thresholds passes"; verify it passes
- [ ] 3.2 Add `lighthouse` and `chrome-launcher` (exact-pinned), `scripts/lighthouse.ts` and the `test:lighthouse` script; verify "Gate on the real build" and, with a dummy server on the port, "Busy port fails" locally (the four medians in the implementation report), fixing what falls short within the design
- [ ] 3.3 Add the CI step and the AGENTS.md gate line for "Wired in"; extend `tests/unit/ci-workflow.test.ts` to assert the step runs `npm run test:lighthouse` on `pull_request` after `npm run test:e2e`; verify it passes (the step going green on the pull request is checked by the secretary before merge)

## 4. Part 4 · Launch (was SITE-017)

- [ ] 4.1 Implement `scripts/launch-files.ts` (`findMissingFiles`) and `tests/unit/launch-check.test.ts` with its two fixtures for "Complete build passes", "Missing file fails", "Absolute site URL checked" and "External links ignored"; verify it passes
- [ ] 4.2 Implement `scripts/launch-check.ts` and the `launch:check` script; verify it runs end to end on the current build (results in the implementation report)
- [ ] 4.3 Add the `PW_LIVE`-gated `live` Playwright project, `tests/live/live.spec.ts` and `test:live`; verify "Not in the regular suites", and that `test:live` runs against the live URL (it fails until launch, which is expected; note it)
- [ ] 4.4 Write `docs/launch.md` with the steps and the rollback from the spec; verify it against "Checklist complete" and "Rollback complete"

## 5. Gates

- [ ] 5.1 Run `npm run check`, `npm test`, `npm run build`, `npm run test:e2e` and `npm run test:lighthouse`; all pass
