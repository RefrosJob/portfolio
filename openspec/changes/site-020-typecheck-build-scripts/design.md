# Design

## Context

SITE-001's `tsconfig.json` has `"types": ["vite/client"]` and `"include": ["src", "tests", "*.config.ts"]`. SITE-002 added `scripts/design-system/{compile-tokens,extract-hx-layer,generate}.ts` and `scripts/sync-design-system.ts`. The last two import `node:fs`, `node:path` and `node:url`. `generate.ts` imports its siblings with `.ts` specifiers (`./compile-tokens.ts`), which Node's type stripping needs: `npm run ds` is `node scripts/design-system/generate.ts` and runs before every `dev` and `build`. `@types/node` is an optional peer of Vite and Vitest and is not installed, so `tsc --types node` fails with TS2688 (SITE-002 r1 reconciled, F2).

## Decisions

- **Two configs, run separately.** Adding `node` to the one config would also let `src` use `process` or `node:fs` without an error, and that would break in the browser bundle. So:
  - `tsconfig.json`: the current compiler options, `"include": ["src", "resume"]`, `types` unchanged (`["vite/client"]`). If a `node` entry is found in its `types` at implementation time, remove it; whatever needed it lives under `tsconfig.node.json`'s includes. `resume/` is the print page's browser code (`resume/main.ts`, RESUME-001). It is included now so the coverage holds whichever task lands first: `tsc` exits 0 while the folder does not exist (checked on TS 7.0.2), and RESUME-001 needs no tsconfig change.
  - `tsconfig.node.json`: the same strict options (repeated in full, no `extends`, so the unit test reads one plain file; the test pins that both configs' `compilerOptions` are equal apart from `types` and `allowImportingTsExtensions`, so the copies cannot drift), plus `"allowImportingTsExtensions": true`. That is valid because `noEmit` is set, and needed because the Node-run scripts import siblings with `.ts`, while the tests import them without an extension (which `bundler` resolution also accepts). `"types": ["node", "vite/client"]` (tests import `?raw`), `lib` `ES2022`, `DOM`, `DOM.Iterable` (jsdom tests and Playwright `evaluate` code use the DOM), and `"include": ["scripts", "tests", "*.config.ts"]`.
  - `check` becomes `biome check . && tsc --noEmit -p tsconfig.json && tsc --noEmit -p tsconfig.node.json`. Separate runs, not `tsc -b` project references: references need `composite` and emitted declarations, which this repo does not want.
- Tests that import `src` modules type-check those modules a second time under the Node config. That is harmless: the browser-only rule is enforced by the first run and by the fixture test below.
- **`@types/node`**: exact-pinned (no `^`, as for every dev dependency here), latest 24.x at implementation time, matching `engines.node` `>=24`.
- **Both configs stay plain JSON**: no comments or trailing commas. `tests/unit/tsconfig.test.ts` reads them with `JSON.parse` through `?raw` imports, which the Node config allows.
- **Fixture test for the browser rule** (in `tests/unit/tsconfig.test.ts`, `// @vitest-environment node`): fixtures `tests/unit/fixtures/tsconfig/node-global.ts` (`export const home = process.env.HOME;`) and `browser-only.ts` (`export const title = document.title;`). For each fixture, the test writes a temporary config `{ "extends": "<repo>/tsconfig.json", "include": ["<absolute fixture path>"] }` inside the repo, under `node_modules/.cache/site-020/`, so that `vite/client` still resolves from the repo's `node_modules`. It runs `node_modules/.bin/tsc --noEmit -p <that config>` with `spawnSync` and removes the config afterwards. The fixtures sit under `tests`, so `tsconfig.node.json` also checks them and they pass there (Node types present), which keeps `npm run check` green. This proves the rule on every test run, not once by hand. It would catch, for example, a future `src` dependency whose types pull in `/// <reference types="node" />`.
- **Existing type errors** the new run finds in `scripts/` are fixed with type-only changes (annotations, narrowing). If one needs a behaviour change, report it instead of making it.
- **AGENTS.md** (the repo copy; the spec role mirrors it to the vault canonical): the gate line reads `npm run check` (Biome + `tsc` on `tsconfig.json` and `tsconfig.node.json`), and the layout line for `scripts/` adds "type-checked with Node types".
- Biome needs no change: it already lints `scripts/` and `tests/`.

## Risks / Trade-offs

- [TypeScript 7 handles `-p` and `extends` differently from `tsc` 5] → the fixture test and the gate run prove both on the pinned compiler.
- [The fixture test spawns the compiler, which is slower than a pure unit test] → two runs over one file each. The native TS 7 compiler keeps that to seconds.
- [A file in a new top-level folder lands outside both configs] → the requirement covers the places TS lives today and the specced `resume/`. The spec role adds a new folder when a task creates one.
