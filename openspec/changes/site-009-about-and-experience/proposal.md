# SITE-009 — About and Experience

## Why

After the landing, recruiters read who Robert is and where he has worked (R5). SITE-005 left both sections as headers only. Rev 5/6 changed their copy: wording not limited to React/Node, Vue at Yester, the agentic AI bullet.

## What Changes

- **01 About:** three prose paragraphs, the reference quote from Martin Bullman (CTO, Yester, without contact details), and a side column with Languages tags (`Russian · C2`, `English · C1`, `Estonian · B2`) and Currently learning tags (`Go`, `Java`, `Rust`). Two columns ≥ 721px, stacked below.
- **02 Experience:** a timeline with Yester (Aug 2026 → Dec 2026), Coolbet (Aug 2021 → Aug 2026; a past entry) with their intros, bullets and tags, then an Education sub-heading with the two schools.
- The design's page rules used here (`s-two`, `s-prose`, `s-stack`, `s-meta`, `s-sub`, `s-entry-note`) ported to `page.css`.

Out of scope:
- Section headers and anchors: SITE-005 (kept as they are).
- Scroll reveals beyond the classes the frame carries: checked in the later motion and accessibility pass.

## Capabilities

### New Capabilities
- `about-experience`: the About and Experience sections' content and layout.

### Modified Capabilities
None.

## Impact

- `index.html` (`#about`, `#experience` bodies), `src/styles/page.css`.
- Tests: `tests/e2e/about-experience.spec.ts`, `tests/e2e/fixtures/copy/about.ts`, `experience.ts`.

## Pipeline

- Task ID: SITE-009
- Epic: [[Epics/SITE]]
- Design: SITE rev 7, *Section · About* (`About.dc.html`) and *Section · Experience* (`Experience.dc.html`) frames
- Design docs: [[Features/SITE/about-experience]], [[Features/SITE/note-2026-12-06-rev5-copy]], [[Epics/SITE]] (R5), Q-006, Q-007, Q-008
- Depends on: SITE-005
- Size: M
- Test suites: Playwright `tests/e2e/about-experience.spec.ts` (desktop and phone)
