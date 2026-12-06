# Tasks

## 1. Configs

- [ ] 1.1 Add `@types/node` (exact 24.x pin) as a dev dependency; `npm ci` succeeds from the updated lockfile
- [ ] 1.2 Narrow `tsconfig.json` to `src`, add `tsconfig.node.json` as in design.md, and change the `check` script to run both
- [ ] 1.3 Add `tests/unit/tsconfig.test.ts` for "Config coverage"; verify it passes
- [ ] 1.4 Run `npm run check`; fix any type errors in `scripts/` with type-only changes (list each in the implementation report); "Clean repo passes"

## 2. Proof by hand

- [ ] 2.1 "Type error in a build script fails the check": add the line, run `npm run check`, paste the failing output into the report, revert
- [ ] 2.2 "Node global in page code fails the check": add the line to a `src` module, run `npm run check`, paste the failing output into the report, revert
- [ ] 2.3 Update the `AGENTS.md` gate and `scripts/` lines

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
