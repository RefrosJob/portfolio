# about-experience Specification

## Purpose
The About and Experience sections: who Robert is in his own words, a reference quote, languages and learning, and his work history and education.

## Requirements

### Requirement: About content
The About section SHALL show its three paragraphs, the reference quote attributed to `Martin Bullman` · `CTO, Yester`, and the Languages and Currently learning tag groups, with exactly the text of the About frame (rev 7).

#### Scenario: About copy matches the design
- **WHEN** the built page is opened
- **THEN** the About paragraphs, quote, attribution and tags equal the strings in `tests/e2e/fixtures/copy/about.ts`; paragraph 1 ends `React, TypeScript and Node are my specialty, not my limit: I'm always open to learning new stacks and new kinds of products.` and paragraph 2 contains `At Yester the frontend was Vue, new to me`

#### Scenario: No private contact details
- **WHEN** the About section's text and links are read
- **THEN** it contains no phone number, email address or link for the quote's author

### Requirement: Experience timeline
The Experience section SHALL show a timeline with, in order: `Full-Stack Engineer` at Yester (`Aug 2026 → Dec 2026 · Tallinn`), `Full-Stack Engineer` at Coolbet (`Aug 2021 → Aug 2026 · Tallinn`, shown as a past entry), then the Education sub-heading with the University of Tartu (`2019 → 2021 · Tartu`) and Tallinna Tööstushariduskeskus (`2015 → 2018 · Tallinn`), with exactly the intros, bullets and tags of the Experience frame (rev 7).

#### Scenario: Experience copy matches the design
- **WHEN** the built page is opened
- **THEN** every entry's meta line, role, organisation, intro, bullets and tags equal `tests/e2e/fixtures/copy/experience.ts`; Yester's tags are `Vue`, `TypeScript`, `Node.js`, `Java`, and its bullets include `Played a significant role in honing and designing Yester's agentic AI workflow.`

#### Scenario: Tags render without list bullets
- **WHEN** a tag list is shown
- **THEN** its items have computed `list-style-type: none`

### Requirement: About and Experience layout
At ≥ 721px About SHALL show prose and quote beside the side column. At ≤ 720px everything SHALL stack into one column, without horizontal scroll.

#### Scenario: Layout at both widths
- **WHEN** About is shown at 1440×900 and at 390×844
- **THEN** at 1440 the side column's left edge is right of the prose's right edge; at 390 the side column starts below the quote; and at 320px wide the document doesn't scroll horizontally

#### Scenario: Accessibility of both sections
- **WHEN** an axe scan runs on About and Experience at both viewports
- **THEN** it reports no `serious` or `critical` violation
