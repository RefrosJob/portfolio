# SITE-015 — Motion and accessibility pass

## Why

With every section built, the whole page must meet the motion budget (R10), the accessibility bar (R11) and the Lighthouse targets (Q-028, Acceptance 9), and must publish nothing private (Acceptance 8) before it may go live. Each section task tests itself; this task checks the page as a whole and makes the checks permanent gates.

## What Changes

- **Scroll reveals:** every section block carries `.hx-reveal` as the frames do. Browsers without scroll-driven animations show the content at rest.
- **Whole-page checks**, added as browser tests:
  - reduced motion leaves no running animation anywhere
  - full-page axe at both viewports
  - keyboard reach of every link and button
  - no horizontal scroll at the six widths
  - every image has its alt text, or is marked decorative
- **Privacy content check:** the rendered page text and links contain no phone number, birth date, gender field, HouseholdManager repo link, plan-usage figure or bracketed placeholder.
- **Lighthouse gate:** `npm run test:lighthouse` runs mobile Lighthouse on the production build (median of 3 runs) and fails below Performance 90, Accessibility 95, Best Practices 95, SEO 90. CI runs it on pull requests.
- Fixes that the checks show, within the existing design (e.g. image sizes, font preloads, a missing `hx-reveal`). Anything that needs a visible change goes to the design role instead.

Out of scope:
- Deploying: SITE-016 and SITE-017.
- New visuals or copy: design first.

## Capabilities

### New Capabilities
- `page-quality`: page-wide motion, accessibility, privacy and performance guarantees, enforced as gates.

### Modified Capabilities
None.

## Impact

- Tests: `tests/e2e/page-quality.spec.ts`, `scripts/lighthouse.ts`, the `test:lighthouse` script, and a CI step. Possible small markup and CSS fixes in `index.html` and `page.css`.
- New dev dependencies: `lighthouse`, `chrome-launcher` (exact-pinned; Chromium from Playwright).

## Pipeline

- Task ID: SITE-015
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, all frames (motion and accessibility rules in *page-shell*)
- Design docs: [[Features/SITE/page-shell]] (Motion, Accessibility, Privacy), [[Epics/SITE]] (R10, R11; Acceptance 4, 6, 7, 8, 9), Q-012, Q-028
- Depends on: SITE-007, SITE-008, SITE-009, SITE-010, SITE-011, SITE-012, SITE-013, SITE-014
- Size: M
- Test suites: Playwright `tests/e2e/page-quality.spec.ts`; Lighthouse `npm run test:lighthouse`
