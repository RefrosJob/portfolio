# SITE-008 — Landing hex field (pointer-lit honeycomb)

## Why

The landing's background is the "bit of B" the user asked for (Q-012): a honeycomb lit by an amber glow that follows the pointer, which drifts on touch and stays still under reduced motion. It's the page's one piece of interactive decoration and must never hurt legibility or performance (R4, R10, R11).

## What Changes

- The DS HexField element (`.hx-field` with `.hx-field__glow`, `aria-hidden`) behind the landing content.
- A small script that sets `--mx` / `--my` on the landing section from the pointer position (percentages of the section box), throttled to animation frames, only for fine pointers. On pointer leave it returns to the resting spot (70%, 30%) and the drift class.
- Touch or no fine pointer: drift only (`hx-field--drift`), no listeners. Reduced motion: static glow at the resting spot, no listeners.
- `@property` registration of `--mx` / `--my` (from the DS) so the glow eases between positions.

Out of scope:
- Any other section's background. The field exists only on the landing.
- The link-preview image's static field (already rendered into `og-image.png`).

## Capabilities

### New Capabilities
- `landing-hex-field`: the landing's decorative, pointer-lit honeycomb and its fallbacks.

### Modified Capabilities
None.

## Impact

- `index.html` (field element in `section#top`), new `src/scripts/field.ts`, `src/main.ts` calls it.
- Tests: `tests/unit/field.test.ts` (jsdom), `tests/e2e/hex-field.spec.ts`.

## Pipeline

- Task ID: SITE-008
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, *Section · Landing (pointer-lit honeycomb)* frame and the *Desktop · 1440 × 900 window* / *Phone · 390 × 844* prototypes; DS HexField
- Design docs: [[Features/SITE/landing]] (Background), [[Features/SITE/page-shell]] (Motion), [[Epics/SITE]] (R4, R10, R11; Acceptance 4)
- Depends on: SITE-007
- Size: S
- Test suites: Vitest `tests/unit/field.test.ts`; Playwright `tests/e2e/hex-field.spec.ts`
