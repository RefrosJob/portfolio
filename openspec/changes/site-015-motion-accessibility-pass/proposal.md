# SITE-015 — Motion and accessibility pass

## Why

With every section built, the whole page must meet the motion budget (R10) and the accessibility bar (R11), and must publish nothing private (Acceptance 8), before it may go live. Each section task tests itself; this task checks the page as a whole and makes those checks permanent. The Lighthouse gate (Q-028) is its own task, SITE-018.

## What Changes

- **Scroll reveals:** every section block except the landing (`hx-stagger`) carries `.hx-reveal` as the frames do; nothing outside the DS's `@supports` block hides content.
- **Whole-page checks**, added as browser tests:
  - reveals end visible
  - reduced motion leaves no running animation anywhere
  - full-page axe at both viewports
  - keyboard reach of every link and button
  - touch targets of at least 44px on phones
  - no horizontal scroll at six widths
  - every image has alt text, or is marked decorative
- **Privacy content check:** the rendered page contains no phone number, birth date, gender field, HouseholdManager repo link, plan-usage figure, bracketed placeholder or local path.
- **Fixes** that the checks show, within the existing design: image sizes, `fetchpriority`, font preloads, a missing `hx-reveal`, invisible hit-area extensions. Anything that needs a visible change goes to the design role instead.

Out of scope:
- The Lighthouse runner and gate: SITE-018.
- Deploying: SITE-016 and SITE-017.
- New visuals or copy: design first.

## Capabilities

### New Capabilities
- `page-quality`: page-wide motion, accessibility and privacy guarantees, enforced as tests.

### Modified Capabilities
None.

## Impact

- Tests: `tests/e2e/page-quality.spec.ts`. Possible small markup and CSS fixes in `index.html` and `page.css`.

## Pipeline

- Task ID: SITE-015
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, all frames (motion and accessibility rules in *page-shell*)
- Design docs: [[Features/SITE/page-shell]] (Motion, Accessibility, Privacy), [[Epics/SITE]] (R10, R11; Acceptance 4, 6, 7, 8), Q-012
- Depends on: SITE-004, SITE-007, SITE-008, SITE-009, SITE-010, SITE-011, SITE-012, SITE-013, SITE-014
- Size: M
- Test suites: Playwright `tests/e2e/page-quality.spec.ts` (desktop and phone)
