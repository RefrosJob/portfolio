# SITE-023 — Content sections, landing field and email dialog

## Why

Every remaining piece of page content from the approved rev 7 design, in one task: the landing's pointer-lit hex field, About and Experience, Projects, Contact with its Copy field, the email fallback dialog the mail links open, Agentic AI and the Gamedev zone. Each part keeps its own requirements, scenarios and test suites.

This change consolidates SITE-008, SITE-009, SITE-010, SITE-011, SITE-012, SITE-013, SITE-014 (PC-004, user request 2026-12-06). Their full content is carried over unchanged, one part each, in the order they are implemented. A reference to an old ID says where that work lives now.

| Part | Was | Title |
|---|---|---|
| 1 | SITE-008 (`site-008-landing-hex-field`) | Landing hex field (pointer-lit honeycomb) |
| 2 | SITE-009 (`site-009-about-and-experience`) | About and Experience |
| 3 | SITE-010 (`site-010-projects`) | Projects |
| 4 | SITE-011 (`site-011-contact`) | Contact |
| 5 | SITE-012 (`site-012-email-fallback-dialog`) | Email fallback dialog |
| 6 | SITE-013 (`site-013-agentic-ai`) | Agentic AI section |
| 7 | SITE-014 (`site-014-gamedev-zone`) | Gamedev zone |

### Part 1 · Landing hex field (pointer-lit honeycomb) (was SITE-008)

The landing's background is the "bit of B" the user asked for (Q-012): a honeycomb lit by an amber glow that follows the pointer, which drifts on touch and stays still under reduced motion. It's the page's one piece of interactive decoration and must never hurt legibility or performance (R4, R10, R11).

### Part 2 · About and Experience (was SITE-009)

After the landing, recruiters read who Robert is and where he has worked (R5). SITE-005 left both sections as headers only. Rev 5/6 changed their copy: wording not limited to React/Node, Vue at Yester, the agentic AI bullet.

### Part 3 · Projects (was SITE-010)

Projects shows what Robert has built (R6, Q-010): two employer case studies told without proprietary screenshots, the private HouseholdManager suite as a sneak peek (three chosen design screens, no code or repo, Q-014, Q-018), and his GitHub (the portfolio repo plus a "going public soon" card). Rev 6 changed the Yester case study to Vue.

### Part 4 · Contact (was SITE-011)

Contact is where a recruiter or client acts (R9): two offer cards with subject-prefilled email buttons, the address to write to directly, and the profile links. Rev 5 reworded both cards; rev 7 adds a Copy button beside the address.

### Part 5 · Email fallback dialog (was SITE-012)

The Email buttons are `mailto:` links. A visitor who reads mail in a browser and has no mail app set up gets nothing, and the main call to action fails silently (Q-035). Rev 7 adds a dialog that opens alongside the mail app with the address, a Copy button and Close (R16, Acceptance 13).

### Part 6 · Agentic AI section (was SITE-013)

The Agentic AI section shows how Robert builds with AI agents (R7, Q-010): the pipeline in prose, a six-step flow with the two gates he decides, a redacted dashboard screenshot and the hexbot mascots. SITE-005 left it as a header. It must publish nothing private (Q-015): only the redacted screenshot, no configs, prompts, paths or plan usage.

### Part 7 · Gamedev zone (was SITE-014)

The Gamedev section steps into Godot's colours and a pixel-art look (R8, Q-021, Q-022): pixel bands in and out, the Godot token zone, a pixel title, prose on Rust and ECS, four chips, a sleeping hexbot and three locked "coming soon" level tiles. SITE-005 left it as a plain header section.

## What Changes

### Part 1 · Landing hex field (pointer-lit honeycomb) (was SITE-008)

- The DS HexField element (`.hx-field` with `.hx-field__glow`, `aria-hidden`) behind the landing content.
- A small script that sets `--mx` / `--my` on the landing section from the pointer position (percentages of the section box), throttled to animation frames, only for fine pointers. On pointer leave it returns to the resting spot (70%, 30%) and the drift class.
- Touch or no fine pointer: drift only (`hx-field--drift`), no listeners. Reduced motion: static glow at the resting spot, no listeners.
- `@property` registration of `--mx` / `--my` (from the DS) so the glow eases between positions.

Out of scope:
- Any other section's background. The field exists only on the landing.
- The link-preview image's static field (already rendered into `og-image.png`).

### Part 2 · About and Experience (was SITE-009)

- **01 About:** three prose paragraphs, the reference quote from Martin Bullman (CTO, Yester, without contact details), and a side column with Languages tags (`Russian · C2`, `English · C1`, `Estonian · B2`) and Currently learning tags (`Go`, `Java`, `Rust`). Two columns ≥ 721px, stacked below.
- **02 Experience:** a timeline with Yester (Aug 2026 → Dec 2026), Coolbet (Aug 2021 → Aug 2026; a past entry) with their intros, bullets and tags, then an Education sub-heading with the two schools.
- The design's page rules used here (`s-two`, `s-prose`, `s-stack`, `s-meta`, `s-sub`, `s-entry-note`) ported to `page.css`.

Out of scope:
- Section headers and anchors: SITE-005 (kept as they are).
- Scroll reveals beyond the classes the frame carries: checked in the later motion and accessibility pass.

### Part 3 · Projects (was SITE-010)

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

### Part 4 · Contact (was SITE-011)

- Two offer cards, side by side ≥ 721px:
  - "A full-time role", with **Email about a role** → `mailto:` with subject `Full-time role`
  - "A project or a contract", with **Email about a project** → subject `Contract work`
- `Or write directly`: the address as a large `mailto:` link with an inline ghost **Copy** button (HxCopyField inline). Copy shows **Copied** and the status line "Copied to your clipboard." for about 2.5s, or the blocked message.
- Ghost buttons **LinkedIn** and **GitHub**, with no Résumé button until the PDF exists (Q-025).
- A shared copy-to-clipboard module, reused by SITE-012 (part 5 of this change).
- The frame's page rules (`s-grid2`, `s-offer-cta`, `s-stack`, `s-actions`, `s-contact__email`) in `page.css`.

Out of scope:
- The email fallback dialog that the mailto links also open: SITE-012 (part 5 of this change).
- The footer: SITE-005.

### Part 5 · Email fallback dialog (was SITE-012)

- One dialog at the page root (DS Modal `hx-modal*` with an HxCopyField box):
  - hex mark
  - title "Nothing happened? Write to this email instead!"
  - the explanatory text, plus "Suggested subject: …" when the button had one
  - the address with **Copy**, and **Close**
  - a centred panel on desktop, a bottom sheet at ≤ 720px
- Five triggers open it, without cancelling the mail link: Landing **Email me**, the phone menu's **Email me** (the menu closes first), Contact's **Email about a role** (subject "Full-time role"), **Email about a project** ("Contract work") and the Contact address link.
- Behaviour:
  - on open, focus moves to Copy and page scroll locks
  - Close, Escape or a click on the backdrop closes it
  - focus returns to the trigger (the menu button for the phone menu)
  - focus is trapped inside; `role="dialog"`, `aria-modal`, labelled by the title
  - the backdrop fades and the panel rises; no motion under reduced motion
- Copy reuses SITE-011 (part 4 of this change)'s copy module and states.

Out of scope:
- Changing any `mailto:` href, or cancelling the mail app (the canvas does; the site must not).
- "Don't show again", storage or click tracking: none (no cookies or analytics).

### Part 6 · Agentic AI section (was SITE-013)

- The section body from the *Section · Agentic AI* frame:
  - the two paragraphs, with hexbot **thinking** and its caption `hard at work`
  - the six-step flow (HxFlow) with steps 01 Design and 06 Merge as gates, the footer line and the legend
  - the redacted PipeBoard screenshot with its alt text and caption
  - the dashed "What stays private" card
  - hexbot **done** with its caption `merged`
- The redacted image served from the site, lazy-loaded with explicit dimensions.
- A guard test: the unredacted `pipeboard-epics.png` never enters the repo or the build.
- The frame's page rules in `page.css`.

Out of scope:
- Any other screenshot (each needs redaction and a design revision, Q-015).
- Mascot sprite art: already in the DS bundle (data URIs).

### Part 7 · Gamedev zone (was SITE-014)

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
- `landing-hex-field`: the landing's decorative, pointer-lit honeycomb and its fallbacks. (part 1)
- `about-experience`: the About and Experience sections' content and layout. (part 2)
- `projects`: the Projects section's case studies, private-project sneak peek and GitHub cards. (part 3)
- `contact`: the Contact section's offers, direct address with Copy, and profile links. (part 4)
- `email-fallback`: the dialog that offers the address to copy whenever an email link is used. (part 5)
- `agentic-ai`: the Agentic AI section's content, flow, screenshot and mascots. (part 6)
- `gamedev-zone`: the Gamedev section's Godot-coloured pixel zone and its content. (part 7)

### Modified Capabilities
- `site-build`: the axe helper in the browser tests waits only for time-based animations (shared test support, before Part 1; SITE-007 PR review, F1).
None.

## Impact

### Shared test support (before Part 1)

- `tests/e2e/support/axe.ts` (animation wait), new `tests/e2e/axe-helper.spec.ts`.

### Part 1 · Landing hex field (pointer-lit honeycomb) (was SITE-008)

- `index.html` (field element in `section#top`), new `src/scripts/field.ts`, `src/main.ts` calls it.
- Tests: `tests/unit/field.test.ts` (jsdom), `tests/e2e/hex-field.spec.ts`.

### Part 2 · About and Experience (was SITE-009)

- `index.html` (`#about`, `#experience` bodies), `src/styles/page.css`.
- Tests: `tests/e2e/about-experience.spec.ts`, `tests/e2e/fixtures/copy/about.ts`, `experience.ts`.

### Part 3 · Projects (was SITE-010)

- `index.html` (`#projects` body), `src/styles/page.css`, new `src/assets/hms-chores.png`, `hms-meals.png`, `hms-conflicts.png` (from the vault).
- Tests: `tests/e2e/projects.spec.ts`, `tests/e2e/fixtures/copy/projects.ts`.

### Part 4 · Contact (was SITE-011)

- `index.html` (`#contact` body, before the footer), new `src/scripts/copy.ts`, `src/main.ts`, `src/styles/page.css`.
- Tests: `tests/unit/copy.test.ts`, `tests/e2e/contact.spec.ts`, `tests/e2e/fixtures/copy/contact.ts`.

### Part 5 · Email fallback dialog (was SITE-012)

- `index.html` (dialog markup as a direct child of `<body>`; `data-email-trigger` and optional `data-email-subject` on the five links), new `src/scripts/email-dialog.ts`, `src/main.ts`, `src/scripts/menu.ts` (a hook so the menu closes before the dialog opens).
- Tests: `tests/unit/email-dialog.test.ts`, `tests/e2e/email-fallback.spec.ts`.

### Part 6 · Agentic AI section (was SITE-013)

- `index.html` (`#agentic-ai` body), `src/styles/page.css`, new `src/assets/pipeboard-epics-redacted.png` (from the vault).
- Tests: `tests/e2e/agentic-ai.spec.ts`, `tests/e2e/fixtures/copy/agentic-ai.ts`, `tests/unit/private-assets.test.ts`.

### Part 7 · Gamedev zone (was SITE-014)

- `index.html` (`#gamedev` replaced in place), `src/styles/page.css`.
- Tests: `tests/e2e/gamedev.spec.ts`, `tests/e2e/fixtures/copy/gamedev.ts`. SITE-005's in-page link tests must still pass unchanged.

## Pipeline

- Task ID: SITE-023
- Epic: [[Epics/SITE]]
- Design:
  - Part 1: SITE rev 7, *Section · Landing (pointer-lit honeycomb)* frame and the *Desktop · 1440 × 900 window* / *Phone · 390 × 844* prototypes; DS HexField
  - Part 2: SITE rev 7, *Section · About* (`About.dc.html`) and *Section · Experience* (`Experience.dc.html`) frames
  - Part 3: SITE rev 7, *Section · Projects* frame (`Projects.dc.html`)
  - Part 4: SITE rev 7, *Section · Contact* frame (`Contact.dc.html`), DS CopyField (inline), DS version as vendored by SITE-002
  - Part 5: SITE rev 7, *Email dialog · …* frames (desktop and phone), DS Modal and CopyField (group *v1 · Overlays*, DS `1796510238-a6be` or later as vendored)
  - Part 6: SITE rev 7, *Section · Agentic AI* frame (`Agentic.dc.html`); DS HxFlow, HxShot, HxMascot (thinking, done)
  - Part 7: SITE rev 7, *Section · Gamedev (Godot zone, pixel bands)* frame (`Gamedev.dc.html`); DS HxZoneGodot, HxLevel, HxMascot (sleep); tokens `gd-*`, `pixel-*`, `px-step`
- Design docs:
  - Part 1: [[Features/SITE/landing]] (Background), [[Features/SITE/page-shell]] (Motion), [[Epics/SITE]] (R4, R10, R11; Acceptance 4)
  - Part 2: [[Features/SITE/about-experience]], [[Features/SITE/note-2026-12-06-rev5-copy]], [[Epics/SITE]] (R5), Q-006, Q-007, Q-008
  - Part 3: [[Features/SITE/projects]], [[Features/SITE/note-2026-12-06-rev5-copy]], [[Epics/SITE]] (R6), Q-010, Q-014, Q-018, Q-023
  - Part 4: [[Features/SITE/contact]], [[Features/SITE/email-fallback]] (Copy), [[Features/SITE/note-2026-12-06-rev5-copy]], [[Epics/SITE]] (R9, R13, R16), Q-024, Q-025, Q-035
  - Part 5: [[Features/SITE/email-fallback]], [[Features/SITE/note-2026-12-06-rev7-email-fallback]], [[Epics/SITE]] (R16, Acceptance 13), Q-035
  - Part 6: [[Features/SITE/agentic]], [[Epics/SITE]] (R7, R11), Q-015, Q-017, Q-020
  - Part 7: [[Features/SITE/gamedev]], [[Epics/SITE]] (R8, R11; Acceptance 5), Q-021, Q-022
- Depends on: SITE-005, SITE-006, SITE-007, SITE-022 (Node types and `tsconfig.node.json` for Part 6's `git ls-files` walk in `tests/unit/private-assets.test.ts`)
- Size: L (one implementer run with a context relay between parts)
- Split: Starts when SITE-007 (landing) has landed; the hex field and the email dialog build on it. SITE-024's page-wide quality checks need every section in place, so this task lands before SITE-024.
- Test suites:
  - Shared (before Part 1): Playwright `tests/e2e/axe-helper.spec.ts`; the fix in `tests/e2e/support/axe.ts`
  - Part 1: Vitest `tests/unit/field.test.ts`; Playwright `tests/e2e/hex-field.spec.ts`
  - Part 2: Playwright `tests/e2e/about-experience.spec.ts` (desktop and phone)
  - Part 3: Playwright `tests/e2e/projects.spec.ts` (desktop and phone)
  - Part 4: Vitest `tests/unit/copy.test.ts`; Playwright `tests/e2e/contact.spec.ts` (desktop and phone)
  - Part 5: Vitest `tests/unit/email-dialog.test.ts`; Playwright `tests/e2e/email-fallback.spec.ts` (desktop and phone)
  - Part 6: Playwright `tests/e2e/agentic-ai.spec.ts` (desktop and phone); Vitest `tests/unit/private-assets.test.ts`
  - Part 7: Playwright `tests/e2e/gamedev.spec.ts` (desktop and phone); SITE-005's `in-page-links.spec.ts` stays green
