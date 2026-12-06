# Tasks

## 1. Configs

- [ ] 1.1 Add `@types/node` (exact 24.x pin) as a dev dependency; `npm ci` succeeds from the updated lockfile
- [ ] 1.2 Narrow `tsconfig.json` to `src` and `resume` (remove any `node` entry from its `types`), add `tsconfig.node.json` as in design.md (with `allowImportingTsExtensions`), and change the `check` script to run both
- [ ] 1.3 Run `npm run check`; fix any type errors in `scripts/` with type-only changes (list each in the implementation report); "Clean repo passes"
- [ ] 1.4 Update the `AGENTS.md` gate and `scripts/` lines

## 2. Tests

- [ ] 2.1 Add `tests/unit/tsconfig.test.ts` for "Config coverage"; verify it passes
- [ ] 2.2 Add the two fixtures and the "Browser config rejects a Node global" case to `tests/unit/tsconfig.test.ts`; verify it passes, and that the temporary configs are gone after the run
- [ ] 2.3 "Type error in a build script fails the check", by hand: add the formatted line, run `npm run check`, paste the `tsc` error line (`TS2322`, with the file) into the report, revert

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
