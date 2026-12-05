# SITE-013 — Agentic AI section

## Why

The Agentic AI section shows how Robert builds with AI agents (R7, Q-010): the pipeline in prose, a six-step flow with the two gates he decides, a redacted dashboard screenshot and the hexbot mascots. SITE-005 left it as a header. It must publish nothing private (Q-015): only the redacted screenshot, no configs, prompts, paths or plan usage.

## What Changes

- The section body from the *Section · Agentic AI* frame:
  - the two paragraphs, with hexbot **thinking** and its caption `hard at work`
  - the six-step flow (HxFlow) with steps 01 Design and 06 Merge as gates, the footer line and the legend
  - the redacted PipeBoard screenshot with its alt text and caption
  - the dashed "What stays private" card
  - hexbot **done** with its caption `merged`
- The redacted image served from the site, lazy-loaded with explicit dimensions.
- A guard test: the unredacted `pipeboard-epics.png` never enters the repo or the build.
- The frame's page rules in `page.css`.

Out of scope:
- Any other screenshot (each needs redaction and a design revision, Q-015).
- Mascot sprite art: already in the DS bundle (data URIs).

## Capabilities

### New Capabilities
- `agentic-ai`: the Agentic AI section's content, flow, screenshot and mascots.

### Modified Capabilities
None.

## Impact

- `index.html` (`#agentic-ai` body), `src/styles/page.css`, new `src/assets/pipeboard-epics-redacted.png` (from the vault).
- Tests: `tests/e2e/agentic-ai.spec.ts`, `tests/e2e/fixtures/copy/agentic-ai.ts`, `tests/unit/private-assets.test.ts`.

## Pipeline

- Task ID: SITE-013
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, *Section · Agentic AI* frame (`Agentic.dc.html`); DS HxFlow, HxShot, HxMascot (thinking, done)
- Design docs: [[Features/SITE/agentic]], [[Epics/SITE]] (R7, R11), Q-015, Q-017, Q-020
- Depends on: SITE-005
- Size: M
- Test suites: Playwright `tests/e2e/agentic-ai.spec.ts` (desktop and phone); Vitest `tests/unit/private-assets.test.ts`
