# Spec Delta

## ADDED Requirements

### Requirement: Type check covers the build scripts
`npm run check` SHALL type-check every TypeScript file in the repo outside `node_modules` and the build output: the page code in `src`, the build scripts in `scripts`, the tests and the root `*.config.ts` files. The page code SHALL be checked without Node's type definitions, so that a use of a Node global or module in `src` fails the check. The scripts, tests and configs SHALL be checked with them.

#### Scenario: Config coverage
- **WHEN** the unit test reads `tsconfig.json` and `tsconfig.node.json`
- **THEN** `tsconfig.json` includes `src` and nothing else, and its `types` does not contain `node`
- **AND** `tsconfig.node.json` includes `scripts`, `tests` and `*.config.ts`, and its `types` contains `node` and `vite/client`
- **AND** the `check` script in `package.json` runs `tsc --noEmit` once for each of the two configs

#### Scenario: Type error in a build script fails the check
- **WHEN** a line `const n: number = 'x';` is added to `scripts/sync-design-system.ts` and `npm run check` runs
- **THEN** the check fails and names that file

#### Scenario: Node global in page code fails the check
- **WHEN** a line `console.log(process.env.HOME);` is added to a module in `src` and `npm run check` runs
- **THEN** the check fails, reporting that `process` cannot be found in that file

#### Scenario: Clean repo passes
- **WHEN** `npm run check` runs on the branch with no deliberate errors
- **THEN** it passes
