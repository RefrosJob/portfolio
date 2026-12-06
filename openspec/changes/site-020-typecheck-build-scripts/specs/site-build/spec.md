# Spec Delta

## ADDED Requirements

### Requirement: Type check covers the build scripts
`npm run check` SHALL type-check every TypeScript file in the repo outside `node_modules` and the build output: the page code in `src` and `resume` (the print page's browser code from RESUME-001), the build scripts in `scripts`, the tests and the root `*.config.ts` files. The page code SHALL be checked without Node's type definitions, so that a use of a Node global or module in `src` or `resume` fails the check. The scripts, tests and configs SHALL be checked with them, and with `.ts` import specifiers allowed, because the scripts run directly under Node.

#### Scenario: Config coverage
- **WHEN** the unit test reads `tsconfig.json` and `tsconfig.node.json`
- **THEN** `tsconfig.json` includes `src` and `resume` and nothing else, its `types` does not contain `node`, and it does not set `allowImportingTsExtensions`
- **AND** `tsconfig.node.json` includes `scripts`, `tests` and `*.config.ts`, its `types` contains `node` and `vite/client`, and it sets `allowImportingTsExtensions` to `true`
- **AND** apart from `types` and `allowImportingTsExtensions`, the two configs' `compilerOptions` are equal
- **AND** the `check` script in `package.json` runs `tsc --noEmit` once for each of the two configs

#### Scenario: Browser config rejects a Node global
- **WHEN** the unit test runs `tsc --noEmit` with `tsconfig.json`'s options over a fixture whose only line is `export const home = process.env.HOME;`
- **THEN** `tsc` exits non-zero, and its output contains `TS2580` or `TS2591` and the name `process`
- **AND** the same run over a fixture whose only line is `export const title = document.title;` exits zero

#### Scenario: Type error in a build script fails the check
- **WHEN** a correctly formatted line `const n: number = 'x';` is added to `scripts/sync-design-system.ts` and `npm run check` runs
- **THEN** Biome passes, and `tsc` fails with `TS2322` in `scripts/sync-design-system.ts`

#### Scenario: Clean repo passes
- **WHEN** `npm run check` runs on the branch with no deliberate errors
- **THEN** it passes, including `scripts/design-system/generate.ts` with its `.ts` import specifiers
