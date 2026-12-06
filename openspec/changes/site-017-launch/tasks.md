# Tasks

## 1. Readiness

- [ ] 1.1 Implement `scripts/launch-files.ts` (`findMissingFiles`) and `tests/unit/launch-check.test.ts` with its two fixtures for "Complete build passes", "Missing file fails", "Absolute site URL checked" and "External links ignored"; verify it passes
- [ ] 1.2 Implement `scripts/launch-check.ts` and the `launch:check` script; verify it runs end to end on the current build (results in the implementation report)

## 2. Live checks and checklist

- [ ] 2.1 Add the `PW_LIVE`-gated `live` Playwright project, `tests/live/live.spec.ts` and `test:live`; verify "Not in the regular suites", and that `test:live` runs against the live URL (it fails until launch, which is expected; note it)
- [ ] 2.2 Write `docs/launch.md` with the steps and the rollback from the spec; verify it against "Checklist complete" and "Rollback complete"

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build`, `npm run test:e2e` and `npm run test:lighthouse`; all pass
