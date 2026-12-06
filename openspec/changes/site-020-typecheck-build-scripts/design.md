# Design

## Context

SITE-001's `tsconfig.json` has `"types": ["vite/client"]` and `"include": ["src", "tests", "*.config.ts"]`. SITE-002 added `scripts/design-system/{compile-tokens,extract-hx-layer,generate}.ts` and `scripts/sync-design-system.ts`. The last two import `node:fs`, `node:path` and `node:url`. `@types/node` is an optional peer of Vite and Vitest and is not installed, so `tsc --types node` fails with TS2688 (SITE-002 r1 reconciled, F2).

## Decisions

- **Two configs, run separately.** Adding `node` to the one config would also let `src` use `process` or `node:fs` without an error, and that would break in the browser bundle. So:
  - `tsconfig.json`: the current compiler options, `"include": ["src"]`, `types` unchanged (`["vite/client"]`).
  - `tsconfig.node.json`: the same strict options (repeated in full, no `extends`, so the unit test reads one plain file), `"types": ["node", "vite/client"]` (tests import `?raw`), `lib` `ES2022`, `DOM`, `DOM.Iterable` (jsdom tests use the DOM), and `"include": ["scripts", "tests", "*.config.ts"]`.
  - `check` becomes `biome check . && tsc --noEmit -p tsconfig.json && tsc --noEmit -p tsconfig.node.json`. Separate runs, not `tsc -b` project references: references need `composite` and emitted declarations, which this repo does not want.
- Tests that import `src` modules type-check those modules a second time under the Node config. That is harmless: the browser-only rule is enforced by the first run.
- **`@types/node`**: exact-pinned (no `^`, as for every dev dependency here), latest 24.x at implementation time, matching `engines.node` `>=24`.
- **Both configs stay plain JSON**: no comments or trailing commas. `tests/unit/tsconfig.test.ts` reads them with `JSON.parse` through `?raw` imports, which the Node config allows.
- **Existing type errors** the new run finds in `scripts/` are fixed with type-only changes (annotations, narrowing). If one needs a behaviour change, report it instead of making it.
- **AGENTS.md** (the repo copy; the spec role mirrors it to the vault canonical): the gate line reads `npm run check` (Biome + `tsc` on `tsconfig.json` and `tsconfig.node.json`), and the layout line for `scripts/` adds "type-checked with Node types".
- Biome needs no change: it already lints `scripts/`.

## Risks / Trade-offs

- [TypeScript 7 handles `-p` differently from `tsc` 5] → the gate run in tasks 2.1–2.3 proves both configs on the pinned compiler.
- [A file in a new top-level folder lands outside both configs] → the requirement covers the four places TS lives today. The spec role adds a new folder when a task creates one.
