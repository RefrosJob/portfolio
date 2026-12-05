# Tasks

## 1. Port

- [ ] 1.1 Implement `scripts/preview-port.ts` and `tests/unit/preview-port.test.ts` for "Default port", "Chosen port" and "Invalid port"; verify it passes
- [ ] 1.2 Use the helper in `vite.config.ts` and `playwright.config.ts`, drop the fixed port from the `preview` script, and add the AGENTS.md line; verify "Two runs at once" by hand (both outputs in the implementation report)

## 2. Gates

- [ ] 2.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
