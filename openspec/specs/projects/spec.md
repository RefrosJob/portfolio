# projects Specification

## Purpose
The Projects section: two employer case studies, the private HouseholdManager suite as a sneak peek, and the GitHub cards.

## Requirements

### Requirement: Case studies
The section SHALL show the Yester and Coolbet case-study cards with exactly the kickers, titles, text, bullets and tags of the Projects frame (rev 7), and no employer screenshots.

#### Scenario: Case-study copy matches the design
- **WHEN** the built page is opened
- **THEN** both cards' text equals `tests/e2e/fixtures/copy/projects.ts`; Yester's tags are `Vue`, `TypeScript`, `Case study` and its bullets include `In production within two weeks, in Vue, new to me`; neither card contains an image

### Requirement: HouseholdManager sneak peek
The HouseholdManager card SHALL show its pitch, the privacy note, its tags and three screens captioned `Chores`, `Weekly meals`, `Sync conflicts` with the frame's alt texts. It SHALL contain no link.

#### Scenario: Screens with captions and alt texts
- **WHEN** the card is shown
- **THEN** it has three images, in order, with alt texts `HouseholdManager chores list on a phone, with overdue, done and open chores`, `HouseholdManager weekly meal plan on a phone` and `HouseholdManager chores list showing two sync conflicts waiting for an admin`, each with `width`, `height` and `loading="lazy"`, and each loads when scrolled into view

#### Scenario: Nothing private is linked
- **WHEN** the card's markup is read
- **THEN** it contains no `<a>` element, and the page contains no link whose URL mentions HouseholdManager

### Requirement: GitHub cards
Under the `On GitHub` sub-heading the section SHALL show the `RefrosJob/portfolio` card with a **View on GitHub** link to `https://github.com/RefrosJob/portfolio`, and the dashed `More on the way` card with the `Soon` tag and no link.

#### Scenario: GitHub cards
- **WHEN** the GitHub cards are read
- **THEN** the first has exactly one link, `View on GitHub` → `https://github.com/RefrosJob/portfolio`; the second has no link and a dashed border

### Requirement: Projects layout
At ≥ 721px the case studies and GitHub cards SHALL sit two per row and the screens three per row. At ≤ 720px all SHALL stack into one column, without horizontal scroll.

#### Scenario: Layout at both widths
- **WHEN** the section is shown at 1440×900 and at 390×844
- **THEN** at 1440 the two case studies share one top position and the three screens share one top position; at 390 each has a distinct top position; at 320px the document doesn't scroll horizontally

#### Scenario: Accessibility of Projects
- **WHEN** an axe scan runs on Projects at both viewports
- **THEN** it reports no `serious` or `critical` violation
