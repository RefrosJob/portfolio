# Tasks

## 1. Part 1 · Type-check the build scripts (was SITE-020)

- [x] 1.1 Add `@types/node` (exact 24.x pin) as a dev dependency; `npm ci` succeeds from the updated lockfile
- [x] 1.2 Narrow `tsconfig.json` to `src` and `resume` (remove any `node` entry from its `types`), add `tsconfig.node.json` as in design.md (with `allowImportingTsExtensions`), and change the `check` script to run both
- [x] 1.3 Run `npm run check`; fix any type errors in `scripts/` with type-only changes (list each in the implementation report); "Clean repo passes"
- [x] 1.4 Update the `AGENTS.md` gate and `scripts/` lines
- [x] 1.5 Add `tests/unit/tsconfig.test.ts` for "Config coverage"; verify it passes
- [x] 1.6 Add the two fixtures and the "Browser config rejects a Node global" case to `tests/unit/tsconfig.test.ts`; verify it passes, and that the temporary configs are gone after the run
- [x] 1.7 "Type error in a build script fails the check", by hand: add the formatted line, run `npm run check`, paste the `tsc` error line (`TS2322`, with the file) into the report, revert

## 2. Part 2 · Configurable preview port for browser tests (was SITE-019)

- [ ] 2.1 Implement `scripts/preview-port.ts` and `tests/unit/preview-port.test.ts` for "Default port", "Chosen port" and "Invalid port"; verify it passes
- [ ] 2.2 Use the helper in `vite.config.ts` and `playwright.config.ts`, drop the fixed port from the `preview` script, and add the AGENTS.md line; verify "Two runs at once" by hand (both outputs in the implementation report)

## 3. Part 3 · Gated GitHub Pages deploy from main (was SITE-016)

- [ ] 3.1 Add `.github/workflows/deploy.yml` as in design.md; verify with `actionlint` if available
- [ ] 3.2 Add `tests/unit/workflows.test.ts` for "Trigger and commit", "Only pushes from this repository deploy", "CI runs on push to main", "Gate in the job condition", "Permissions and concurrency" and "CI still never deploys" (add `yaml`, exact-pinned, if it isn't there yet); verify it passes
- [ ] 3.3 Add a "Deploy" section to `README.md` (deploys after green CI for pushes to `main` while `SITE_LIVE` is `true`; launch in SITE-017 (now SITE-024, part 4)); verify it matches the workflow

## 4. Gates

- [ ] 4.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
