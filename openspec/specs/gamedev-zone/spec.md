# gamedev-zone Specification

## Purpose
The Gamedev section: a Godot-coloured, pixel-art zone entered and left through pixel bands, with Robert's Godot experiments and three locked "coming soon" projects.

## Requirements

### Requirement: Zone and transitions
The Gamedev section SHALL begin with a pixel band from the page ground into the Godot ground, show its content on the Godot ground (`gd-bg` #202531) with the `gd-*` colours, and end with the reversed band back to the page ground before Contact. Text inside the zone SHALL use the zone's ink and `gd-accent` colours, never `gd-blue`, for text.

#### Scenario: Godot ground and bands
- **WHEN** the section is shown
- **THEN** a band precedes the zone and a reversed band follows it, both `aria-hidden`; the zone's computed background is `rgb(32, 37, 49)`; no text element in the zone has computed colour `rgb(71, 140, 191)`

#### Scenario: Anchor still works
- **WHEN** the Gamedev nav link is clicked, and when `/portfolio/#gamedev` is loaded
- **THEN** the Gamedev `h2` (id `gd-title`) is in view below the 64px nav

### Requirement: Gamedev content
The zone SHALL show the header `05 // Gamedev` with the title "Games, built with agents" in the pixel face, the two paragraphs, chips `Godot`, `Rust`, `ECS`, `Agentic AI`, the sleeping hexbot (alt `A small blue pixel robot, asleep`, caption `asleep until launch`), the sub-heading `Projects · coming soon`, and three level tiles `LVL 01`, `LVL 02`, `LVL 03`, each "Coming soon" / "A Godot project, in development", with exactly the text of the frame (rev 7).

#### Scenario: Copy and pixel title
- **WHEN** the built page is opened
- **THEN** the section's text equals `tests/e2e/fixtures/copy/gamedev.ts`, and the `h2`'s computed font family starts with `"Pixelify Sans"`

#### Scenario: Tiles are not links
- **WHEN** the level tiles are read
- **THEN** there are three, none contains a link or a button, and only `LVL 01` carries the accent border

### Requirement: Mascot and motion
The sleeping hexbot SHALL animate (breathing, drifting Zs) unless reduced motion is preferred, in which case it SHALL show its first frame.

#### Scenario: Mascot animates
- **WHEN** the section is shown without reduced motion
- **THEN** the sleeping mascot has a running animation (`element.getAnimations()`)

#### Scenario: Reduced motion
- **WHEN** the section is shown with `prefers-reduced-motion: reduce`
- **THEN** the mascot and the bands have no running animation

### Requirement: Gamedev layout and accessibility
At ≥ 721px the mascot SHALL sit right of the text and the tiles in one row. At ≤ 720px the mascot SHALL sit below the chips and the tiles in one column. The zone SHALL pass the accessibility scan, including contrast.

#### Scenario: Layout at both widths
- **WHEN** the section is shown at 1440×900 and at 390×844
- **THEN** at 1440 the three tiles share one top position; at 390 each tile is below the previous; at 320px the document doesn't scroll horizontally

#### Scenario: Accessibility of the zone
- **WHEN** an axe scan runs on the section at both viewports
- **THEN** it reports no `serious` or `critical` violation, including `color-contrast`
