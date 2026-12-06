# landing-hex-field Specification

## Purpose
The landing's decorative honeycomb background: lit under the pointer on devices with a fine pointer, drifting on touch, still under reduced motion, and never in the way of content or assistive technology.

## Requirements

### Requirement: Decorative field behind the landing
The landing SHALL contain the HexField behind its content. It SHALL be hidden from assistive technology and SHALL not receive pointer events.

#### Scenario: Field is decorative
- **WHEN** the landing is inspected
- **THEN** the field element has `aria-hidden="true"`, computed `pointer-events: none`, and the landing's links remain clickable over it

### Requirement: Pointer-lit glow
On a device with a fine pointer and no reduced-motion preference, moving the pointer over the landing SHALL set `--mx` and `--my` on the landing to the pointer's position as percentages of the section box, at most once per animation frame. Leaving the section SHALL restore 70% / 30% and the drift state.

#### Scenario: Glow follows the pointer
- **WHEN** at 1440×900 the mouse moves to the point at 25% width and 50% height of the landing section
- **THEN** within one animation frame the section's `--mx` is `25.0%` and `--my` is `50.0%` (±0.5), and the field is not in the drift state

#### Scenario: Pointer leaves
- **WHEN** the mouse then moves out of the landing
- **THEN** `--mx` is `70%`, `--my` is `30%`, and the field is in the drift state

### Requirement: Touch and reduced-motion fallbacks
Without a fine pointer the field SHALL drift by itself and the script SHALL add no pointer listeners. With `prefers-reduced-motion: reduce` the glow SHALL stay at the resting spot with no animation and no pointer listeners.

#### Scenario: Touch device drifts
- **WHEN** the page is opened on the phone project (touch, no fine pointer)
- **THEN** the field is in the drift state and tapping the landing doesn't change `--mx` / `--my`

#### Scenario: Reduced motion is static
- **WHEN** the page is opened at 1440×900 with `prefers-reduced-motion: reduce` and the mouse moves over the landing
- **THEN** `--mx` / `--my` stay `70%` / `30%` and the field's glow has no running animation

### Requirement: Legibility over the field
Text on the landing SHALL keep WCAG AA contrast with the glow under it.

#### Scenario: Contrast with the glow under the lede
- **WHEN** the pointer rests over the lede at 1440×900 and axe runs on the landing
- **THEN** axe reports no `color-contrast` violation
