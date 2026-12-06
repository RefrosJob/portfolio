# RESUME-005 — Print-theme tokens

## Why

The résumé uses the design system's print theme (R1), which SITE-002's compiler deliberately leaves out of the site's tokens. The résumé print page (RESUME-001) needs those values as CSS custom properties. Split from RESUME-001 to keep it one sitting.

## What Changes

- `compileTokens(tokens, theme = 'dark')` accepts `'print'`; the generator also writes `src/styles/generated/tokens-print.css` (git-ignored, like the site's generated CSS). The site never loads it.
- A golden fixture built from the RESUME design's `resume.css` plus the theme-independent tokens added to the DS since.

Out of scope:
- The print page itself: RESUME-001.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `design-tokens`: adds the print-theme output for the résumé (the site's output is unchanged).

## Impact

- `scripts/design-system/compile-tokens.ts` and the generator script; new `tests/unit/print-tokens.test.ts` and its golden fixture.

## Pipeline

- Task ID: RESUME-005
- Epic: [[Epics/RESUME]]
- Design: RESUME rev 3, `resume.css` (`:root`, print theme); DS v1 `tokens.json` theme `print`
- Design docs: [[Features/RESUME/resume]], [[Epics/RESUME]] (R1)
- Depends on: SITE-002
- Size: S
- Test suites: Vitest `tests/unit/print-tokens.test.ts`
