# Tasks

## 1. Readiness

- [ ] 1.1 Implement `scripts/launch-check.ts` and the `launch:check` script; verify "Readiness passes on a complete build" and, with a temporary link to a missing file, "Missing file fails" (results in the implementation report)

## 2. Live checks and checklist

- [ ] 2.1 Add the `live` Playwright project, `tests/live/live.spec.ts` and `test:live`; verify "Not in the regular suites" (it doesn't run in `test:e2e`) and that it runs against the live URL (it fails until launch, which is expected; note it)
- [ ] 2.2 Write `docs/launch.md` with the steps and rollback from the spec; verify it against "Checklist complete"

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
