# SITE-010 — Projects

## Why

Projects shows what Robert has built (R6, Q-010): two employer case studies told without proprietary screenshots, the private HouseholdManager suite as a sneak peek (three chosen design screens, no code or repo, Q-014, Q-018), and his GitHub (the portfolio repo plus a "going public soon" card). Rev 6 changed the Yester case study to Vue.

## What Changes

- Two case-study cards, side by side ≥ 721px:
  - Yester: `Vue`, `TypeScript`, `Case study`
  - Coolbet: `TypeScript`, `Node.js`, `React`, `PostgreSQL`, `Case study`
- The full-width HouseholdManager card: pitch, privacy note, tags, and three captioned screens (Chores, Weekly meals, Sync conflicts) with their alt texts. Three columns ≥ 721px, one below.
- The "On GitHub" sub-heading with two cards:
  - `RefrosJob/portfolio` with a ghost **View on GitHub** button
  - the dashed "More on the way" card, with no link
- The three HouseholdManager images served from the site, lazy-loaded with explicit dimensions.
- The frame's page rules (`s-grid2`, `s-span`, `s-hms`, `s-peeks`, `s-repo`, `s-repo--soon`, `s-placeholder`) in `page.css`.

Out of scope:
- Any link to HouseholdManager code or a repo: never (Q-014).
- Screenshots of employer products: never (proprietary).

## Capabilities

### New Capabilities
- `projects`: the Projects section's case studies, private-project sneak peek and GitHub cards.

### Modified Capabilities
None.

## Impact

- `index.html` (`#projects` body), `src/styles/page.css`, new `src/assets/hms-chores.png`, `hms-meals.png`, `hms-conflicts.png` (from the vault).
- Tests: `tests/e2e/projects.spec.ts`, `tests/e2e/fixtures/copy/projects.ts`.

## Pipeline

- Task ID: SITE-010
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, *Section · Projects* frame (`Projects.dc.html`)
- Design docs: [[Features/SITE/projects]], [[Features/SITE/note-2026-12-06-rev5-copy]], [[Epics/SITE]] (R6), Q-010, Q-014, Q-018, Q-023
- Depends on: SITE-005
- Size: M
- Test suites: Playwright `tests/e2e/projects.spec.ts` (desktop and phone)
