# SITE-014 — Gamedev zone

## Why

The Gamedev section steps into Godot's colours and a pixel-art look (R8, Q-021, Q-022): pixel bands in and out, the Godot token zone, a pixel title, prose on Rust and ECS, four chips, a sleeping hexbot and three locked "coming soon" level tiles. SITE-005 left it as a plain header section.

## What Changes

- The `#gamedev` section is restructured to the frame's markup:
  - `section.s-gamedev`, which keeps the id, `aria-labelledby="gd-title"` and a 64px scroll margin
  - the in band `.hx-px-band`, the `.hx-zone-godot` body, and the out band `.hx-px-band--out`
- Inside the zone:
  - the header (pixel title "Games, built with agents"), the two paragraphs, and chips Godot · Rust · ECS · Agentic AI
  - hexbot **asleep** (alt `A small blue pixel robot, asleep`, caption `asleep until launch`)
  - the `Projects · coming soon` sub-heading and three level tiles `LVL 01` to `LVL 03` (not links)
- The frame's page rules (`s-gamedev*`) in `page.css`.

Out of scope:
- Real Gamedev projects: a design revision first (Q-021 rule).
- The Godot logo: never used.

## Capabilities

### New Capabilities
- `gamedev-zone`: the Gamedev section's Godot-coloured pixel zone and its content.

### Modified Capabilities
None.

## Impact

- `index.html` (`#gamedev` replaced in place), `src/styles/page.css`.
- Tests: `tests/e2e/gamedev.spec.ts`, `tests/e2e/fixtures/copy/gamedev.ts`. SITE-005's in-page link tests must still pass unchanged.

## Pipeline

- Task ID: SITE-014
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, *Section · Gamedev (Godot zone, pixel bands)* frame (`Gamedev.dc.html`); DS HxZoneGodot, HxLevel, HxMascot (sleep); tokens `gd-*`, `pixel-*`, `px-step`
- Design docs: [[Features/SITE/gamedev]], [[Epics/SITE]] (R8, R11; Acceptance 5), Q-021, Q-022
- Depends on: SITE-005
- Size: M
- Test suites: Playwright `tests/e2e/gamedev.spec.ts` (desktop and phone); SITE-005's `in-page-links.spec.ts` stays green
