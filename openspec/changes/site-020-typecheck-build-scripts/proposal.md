# SITE-020 — Type-check the build scripts

## Why

`npm run check` runs `tsc --noEmit` over `src`, `tests` and `*.config.ts` only. The build-time Node scripts in `scripts/` are linted by Biome but never type-checked: `generate.ts` and `sync-design-system.ts` (SITE-002) are outside the check, and the pure modules are checked only because a test imports them (SITE-002 r1 reconciled, F2). More Node scripts are coming: the résumé PDF and privacy guard (RESUME-001–003), the privacy scan (SITE-015), the launch checks (SITE-017), Lighthouse (SITE-018) and the preview port (SITE-019). Without this task their type errors would surface only at run time, and for the privacy guard possibly not at all. Checking them needs Node's type definitions, which the repo does not have yet.

## What Changes

- Add `@types/node` as an exact-pinned dev dependency (24.x, matching the Node 24 engine).
- Split the type check into two configs. `tsconfig.json` covers `src` and `resume` (the print page from RESUME-001): browser code, no Node types. A new `tsconfig.node.json` covers `scripts`, `tests` and `*.config.ts` with Node types. `npm run check` runs both.
- Fix any type errors the new check finds in existing scripts, without changing what they do.
- Unit tests pin the two configs' coverage and prove that a Node global in page code fails the compiler.

Out of scope:
- The SITE-002 review's minor sync-script findings (relative `SOURCE.md` path, the `unknown` version fallback, the `url()` and `@import` guards). SITE-002 has merged; they are recorded in `Reviews/SITE-002/r1-reconciled.md` and the merged PR's notes, and become work only if the user asks.
- New scripts or new checks: SITE-018/019 and RESUME add their own scripts, and this check then covers them.
- CI: `ci.yml` already runs `npm run check`, so nothing changes there.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `site-build`: adds a requirement that the type check covers the build scripts and keeps Node types out of the page code.

## Impact

- `package.json` (`@types/node`, the `check` script), `package-lock.json`, `tsconfig.json`, new `tsconfig.node.json`, `AGENTS.md` (gate line), possibly type-only fixes in `scripts/`.
- Tests: `tests/unit/tsconfig.test.ts`, fixtures `tests/unit/fixtures/tsconfig/node-global.ts` and `browser-only.ts`.
- SITE-019 now depends on this task. Its `process.env` helper in `scripts/` and the configs that import it are typed by `tsconfig.node.json`, so it never needs `node` in `tsconfig.json`.

## Pipeline

- Task ID: SITE-020
- Epic: [[Epics/SITE]]
- Design: Not applicable — no visible UI (toolchain)
- Design docs: Reviews/SITE-002/r1-reconciled.md (F2), [[Architecture/README]] (stack and gates), [[Architecture/Features/SITE]]
- Depends on: SITE-002
- Size: S
- Test suites: Vitest `tests/unit/tsconfig.test.ts` (config coverage; browser config rejects a Node global); `npm run check` with a deliberate type error in a script, verified by hand
