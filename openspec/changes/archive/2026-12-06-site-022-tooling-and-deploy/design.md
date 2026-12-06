# Design

## How to work through this change

Implement the parts in order. Each part keeps its own context, decisions and risks below. Commit after each part (a natural point for a context relay), with that part's own verify steps from `tasks.md` passing. The repo gates run once at the end, in the last section of `tasks.md`.

## Part 1 · Type-check the build scripts (was SITE-020)

### Context

SITE-001's `tsconfig.json` has `"types": ["vite/client"]` and `"include": ["src", "tests", "*.config.ts"]`. SITE-002 added `scripts/design-system/{compile-tokens,extract-hx-layer,generate}.ts` and `scripts/sync-design-system.ts`. The last two import `node:fs`, `node:path` and `node:url`. `generate.ts` imports its siblings with `.ts` specifiers (`./compile-tokens.ts`), which Node's type stripping needs: `npm run ds` is `node scripts/design-system/generate.ts` and runs before every `dev` and `build`. `@types/node` is an optional peer of Vite and Vitest and is not installed, so `tsc --types node` fails with TS2688 (SITE-002 r1 reconciled, F2).

### Decisions

- **Two configs, run separately.** Adding `node` to the one config would also let `src` use `process` or `node:fs` without an error, and that would break in the browser bundle. So:
  - `tsconfig.json`: the current compiler options, `"include": ["src", "resume"]`, `types` unchanged (`["vite/client"]`). If a `node` entry is found in its `types` at implementation time, remove it; whatever needed it lives under `tsconfig.node.json`'s includes. `resume/` is the print page's browser code (`resume/main.ts`, RESUME-001 (now RESUME-006, part 2)). It is included now so the coverage holds whichever task lands first: `tsc` exits 0 while the folder does not exist (checked on TS 7.0.2), and RESUME-001 (now RESUME-006, part 2) needs no tsconfig change.
  - `tsconfig.node.json`: the same strict options (repeated in full, no `extends`, so the unit test reads one plain file; the test pins that both configs' `compilerOptions` are equal apart from `types` and `allowImportingTsExtensions`, so the copies cannot drift), plus `"allowImportingTsExtensions": true`. That is valid because `noEmit` is set, and needed because the Node-run scripts import siblings with `.ts`, while the tests import them without an extension (which `bundler` resolution also accepts). `"types": ["node", "vite/client"]` (tests import `?raw`), `lib` `ES2022`, `DOM`, `DOM.Iterable` (jsdom tests and Playwright `evaluate` code use the DOM), and `"include": ["scripts", "tests", "*.config.ts"]`.
  - `check` becomes `biome check . && tsc --noEmit -p tsconfig.json && tsc --noEmit -p tsconfig.node.json`. Separate runs, not `tsc -b` project references: references need `composite` and emitted declarations, which this repo does not want.
- Tests that import `src` modules type-check those modules a second time under the Node config. That is harmless: the browser-only rule is enforced by the first run and by the fixture test below.
- **`@types/node`**: exact-pinned (no `^`, as for every dev dependency here), latest 24.x at implementation time, matching `engines.node` `>=24`.
- **Both configs stay plain JSON**: no comments or trailing commas. `tests/unit/tsconfig.test.ts` reads them with `JSON.parse` through `?raw` imports, which the Node config allows.
- **Fixture test for the browser rule** (in `tests/unit/tsconfig.test.ts`, `// @vitest-environment node`): fixtures `tests/unit/fixtures/tsconfig/node-global.ts` (`export const home = process.env.HOME;`) and `browser-only.ts` (`export const title = document.title;`). For each fixture, the test writes a temporary config `{ "extends": "<repo>/tsconfig.json", "include": ["<absolute fixture path>"] }` inside the repo, under `node_modules/.cache/site-020/`, so that `vite/client` still resolves from the repo's `node_modules`. It runs `node_modules/.bin/tsc --noEmit -p <that config>` with `spawnSync` and removes the config afterwards. The fixtures sit under `tests`, so `tsconfig.node.json` also checks them and they pass there (Node types present), which keeps `npm run check` green. This proves the rule on every test run, not once by hand. It would catch, for example, a future `src` dependency whose types pull in `/// <reference types="node" />`.
- **Existing type errors** the new run finds in `scripts/` are fixed with type-only changes (annotations, narrowing). If one needs a behaviour change, report it instead of making it.
- **AGENTS.md** (the repo copy; the spec role mirrors it to the vault canonical): the gate line reads `npm run check` (Biome + `tsc` on `tsconfig.json` and `tsconfig.node.json`), and the layout line for `scripts/` adds "type-checked with Node types".
- Biome needs no change: it already lints `scripts/` and `tests/`.

### Risks / Trade-offs

- [TypeScript 7 handles `-p` and `extends` differently from `tsc` 5] → the fixture test and the gate run prove both on the pinned compiler.
- [The fixture test spawns the compiler, which is slower than a pure unit test] → two runs over one file each. The native TS 7 compiler keeps that to seconds.
- [A file in a new top-level folder lands outside both configs] → the requirement covers the places TS lives today and the specced `resume/`. The spec role adds a new folder when a task creates one.

## Part 2 · Configurable preview port for browser tests (was SITE-019)

### Context

SITE-001: `preview` is `vite preview --port 4173 --strictPort`; `playwright.config.ts` hard-codes `http://localhost:4173/portfolio/` as `baseURL` and `webServer.url`, with `reuseExistingServer: false`.

### Decisions

- **Helper** `scripts/preview-port.ts` exports `previewPort(env = process.env)` and `previewBaseUrl(env)`; both configs import it. Pure, so it is unit-tested without starting a server.
- `vite.config.ts` sets `preview: { port: previewPort(), strictPort: true }`, and the `preview` script becomes `vite preview`.
- `playwright.config.ts` uses `previewBaseUrl()` for `baseURL` and `webServer.url`.
- **AGENTS.md** (repo copy in this task; spec mirrors the vault canonical): "Parallel browser-test runs on one machine: give each a distinct `PW_PORT`."
- The pipeline's reviewer briefs are outside the repo; the spec role passes the note on to the secretary.

### Risks / Trade-offs

- [A stale preview from a crashed run still holds a port] → `strictPort` makes that a clear start-up error naming the port, rather than a silent move.

## Part 3 · Gated GitHub Pages deploy from main (was SITE-016)

### Context

GitHub Pages for `RefrosJob/portfolio` uses `build_type: workflow`. The site live today is the old one, a 2024-03-21 deployment from the `gh-pages` branch. The `github-pages` environment has custom deployment branch policies `main` and `gh-pages`, so a deploy job may run from `main` (and a `workflow_dispatch` from any other branch is refused). The old site's code is kept in `legacy`; its workflow files there have no `.yml` extension and never run.

This batch follows the reading of the user's spec-pane answer (2026-12-06): `main` is the integration branch, the pipeline merges into it, and Pages deploys from it once `SITE_LIVE` is `true`. CI (`ci.yml`) runs on pushes to `main` only with the SPEC-SITE-1 amendment (PR #2), which must merge first. Under the other reading still open with the user (`dev` as the base, one release PR `dev → main` merged by the secretary, inbox 2026-12-06 00:51), this workflow is unchanged: the release merge is the push to `main` it follows.

### Decisions

- **`workflow_run` after CI**, not a second build on `push`: the deploy happens only when the gates passed for that commit. Docs-only pushes skip CI (paths-ignore), so they don't redeploy; that's correct, because the site didn't change.
- **Push events from this repository only:** `workflow_run`'s `branches` filter matches the *head branch* of the run, which a fork's pull request controls. The job condition therefore also requires `event == 'push'`, `head_branch == 'main'` and `head_repository.full_name == github.repository`.
- **Gate with a repository variable** (`SITE_LIVE`), set in the repo settings by the user. Alternative (an `if: false` committed and later removed) rejected: a code change to go live is slower and easier to get wrong.
- **Build again in the deploy job** (`npm ci`, `npm run build` on Node from `.nvmrc`) rather than passing CI's artifact between workflows: simpler, and the same commit gives the same output.
- **Steps:** `actions/checkout` (ref from `workflow_run.head_sha`, else the dispatched ref), `actions/setup-node`, `npm ci`, `npm run build`, `actions/configure-pages`, `actions/upload-pages-artifact` (path `dist`), `actions/deploy-pages`.
- **Test:** `tests/unit/workflows.test.ts` parses both workflows with `yaml` and asserts the spec's scenarios. It compares the `if` expression with the exact string in the spec (whitespace normalised), so an `||` slip can't pass, and evaluates that string over the spec's table of contexts with a tiny evaluator for `==`, `&&`, `||` and parentheses (or `expr-eval`-style hand code; no new dependency needed). It also requires `on.workflow_run.workflows` to contain `ci.yml`'s `name`, so a rename can't silently stop deploys.

### Risks / Trade-offs

- [SITE-001 is implemented before PR #2 merges, with `push` on `dev`] → "CI runs on push to main" fails, so the coupling can't break silently. The secretary rebases SITE-001 after PR #2 (Reviews/SPEC-SITE-1/r5-spec.md).
