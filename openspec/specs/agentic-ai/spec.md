# agentic-ai Specification

## Purpose
The Agentic AI section: how Robert's agent pipeline works, the decisions he keeps, a redacted dashboard screenshot and the hexbot mascots, with nothing private published.

## Requirements

### Requirement: Agentic AI content
The section SHALL show its two paragraphs, the six flow steps `01 Design` "I approve every design", `02 Spec` "Specs and tasks", `03 Build` "One agent per task", `04 Review` "Two models, reconciled", `05 E2E` "Tests in a browser", `06 Merge` "I merge, nobody else", the footer line and legend, and the screenshot caption, with exactly the text of the frame (rev 7). The frame's "What stays private" card SHALL NOT be shown: it is internal design information.

#### Scenario: Copy matches the design
- **WHEN** the built page is opened
- **THEN** the section's text equals `tests/e2e/fixtures/copy/agentic-ai.ts`, and the flow has six steps in that order

#### Scenario: Gates are marked
- **WHEN** the flow is read
- **THEN** exactly steps 01 and 06 carry the gate style, and the legend reads `white = a decision I make`

### Requirement: Redacted screenshot only
The section SHALL show the redacted PipeBoard screenshot with alt `PipeBoard showing this project's three epics: BASELINE in design review, RESUME and SITE in design`, lazy-loaded with explicit dimensions. The unredacted screenshot SHALL never be in the repository or the build.

#### Scenario: Screenshot shown
- **WHEN** the section is scrolled into view
- **THEN** the image with that alt text has loaded, with `width`, `height` and `loading="lazy"`

#### Scenario: Unredacted image never ships
- **WHEN** the repository's tracked files and `dist/` are listed, and their PNG files are hashed
- **THEN** no file is named `pipeboard-epics.png`, and no PNG has the same bytes as the vault's unredacted `Features/SITE/assets/pipeboard-epics.png` (its SHA-256 is fixed in the test)

### Requirement: Mascots
The section SHALL show hexbot thinking (alt `A small orange pixel robot, thinking`, caption `hard at work`) beside the prose and hexbot done (alt `A small orange pixel robot, hopping happily`, caption `merged`). Under reduced motion each SHALL show its first frame without animating.

#### Scenario: Mascots animate
- **WHEN** the section is shown without reduced motion
- **THEN** both mascots have their accessible names, and each has a running animation (`element.getAnimations()`)

#### Scenario: Mascots under reduced motion
- **WHEN** the section is shown with `prefers-reduced-motion: reduce`
- **THEN** neither mascot has a running animation

### Requirement: Agentic AI layout
At ≥ 721px the flow SHALL be horizontal. At ≤ 720px it SHALL be a vertical list, and the section SHALL not scroll horizontally down to 320px.

#### Scenario: Flow orientation
- **WHEN** the flow is shown at 1440×900 and at 390×844
- **THEN** at 1440 the six steps share one top position; at 390 each step is below the previous one; at 320px the document doesn't scroll horizontally

#### Scenario: Accessibility of the section
- **WHEN** an axe scan runs on the section at both viewports
- **THEN** it reports no `serious` or `critical` violation
