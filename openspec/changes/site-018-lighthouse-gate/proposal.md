# SITE-018 — Lighthouse gate

## Why

The user set the bar for the finished page: mobile Lighthouse at least Performance 90, Accessibility 95, Best Practices 95 and SEO 90 (Q-028, Acceptance 9). This task makes that a gate that runs locally and on every pull request, so later work can't quietly lower the scores. It was split from SITE-015 to keep both tasks one sitting each.

## What Changes

- `npm run test:lighthouse`: runs mobile Lighthouse three times on the production build served by `vite preview`, takes the median per category, prints a table, and fails below the thresholds.
- The median and threshold logic in a pure module with a unit test, including the failing path.
- A CI step that runs it on pull requests, after the browser tests.
- The gate list in `AGENTS.md` names `npm run test:lighthouse`.
- Fixes that the gate shows, within the existing design, as in SITE-015. Anything visible goes to design.

Out of scope:
- Changing the thresholds: they are the user's (Q-028).
- Lighthouse CI server or history.

## Capabilities

### New Capabilities
- `lighthouse-gate`: the Lighthouse score bar as an enforced gate.

### Modified Capabilities
None.

## Impact

- New `scripts/lighthouse.ts`, `scripts/lighthouse-score.ts`, `tests/unit/lighthouse-score.test.ts`; `package.json` script `test:lighthouse`; a CI step in `ci.yml`; one line in `AGENTS.md`.
- New dev dependencies: `lighthouse`, `chrome-launcher` (exact-pinned; Chromium from Playwright).

## Pipeline

- Task ID: SITE-018
- Epic: [[Epics/SITE]]
- Design: Not applicable — no visible UI (a quality gate; fixes stay within the approved rev 7 design)
- Design docs: [[Epics/SITE]] (Acceptance 9), Q-028
- Depends on: SITE-004, SITE-015, SITE-019
- Size: S
- Test suites: Vitest `tests/unit/lighthouse-score.test.ts`; `npm run test:lighthouse`
