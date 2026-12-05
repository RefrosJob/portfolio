# Design

## Context

SITE-001: `preview` is `vite preview --port 4173 --strictPort`; `playwright.config.ts` hard-codes `http://localhost:4173/portfolio/` as `baseURL` and `webServer.url`, with `reuseExistingServer: false`.

## Decisions

- **Helper** `scripts/preview-port.ts` exports `previewPort(env = process.env)` and `previewBaseUrl(env)`; both configs import it. Pure, so it is unit-tested without starting a server.
- `vite.config.ts` sets `preview: { port: previewPort(), strictPort: true }`, and the `preview` script becomes `vite preview`.
- `playwright.config.ts` uses `previewBaseUrl()` for `baseURL` and `webServer.url`.
- **AGENTS.md** (repo copy in this task; spec mirrors the vault canonical): "Parallel browser-test runs on one machine: give each a distinct `PW_PORT`."
- The pipeline's reviewer briefs are outside the repo; the spec role passes the note on to the secretary.

## Risks / Trade-offs

- [A stale preview from a crashed run still holds a port] → `strictPort` makes that a clear start-up error naming the port, rather than a silent move.
