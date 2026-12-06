# SITE-019 — Configurable preview port for browser tests

## Why

The browser tests serve the build on a fixed port, 4173 (SITE-001). The pipeline runs two reviewers, and sometimes several implementers, on one machine at once, and their runs collide: the second fails to start ("port already used") or loses its server when the first stops (SITE-001 r1 reconciled, F1). A port chosen per run fixes it.

## What Changes

- An environment variable `PW_PORT` (default `4173`) sets the port of `vite preview` and the browser tests' base URL together.
- `AGENTS.md` tells parallel runs on one machine to pick distinct ports.

Out of scope:
- Picking a free port automatically: an explicit port is easier to debug and to reuse.
- CI: one run per job, the default stays.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `site-build`: adds a requirement for the configurable preview port.

## Impact

- `vite.config.ts` (`preview.port`), `playwright.config.ts` (`baseURL`, `webServer.url`), the `preview` script (drops the fixed `--port`), `AGENTS.md`. Node types come from SITE-020's `tsconfig.node.json`, which covers `scripts/` and `*.config.ts`; never add `node` to `tsconfig.json`.
- Tests: `tests/unit/preview-port.test.ts`.

## Pipeline

- Task ID: SITE-019
- Epic: [[Epics/SITE]]
- Design: Not applicable — no visible UI (test tooling)
- Design docs: Reviews/SITE-001/r1-reconciled.md (F1), [[Architecture/README]] (stack and gates)
- Depends on: SITE-001, SITE-020
- Size: S
- Test suites: Vitest `tests/unit/preview-port.test.ts`; Playwright run with `PW_PORT` set
