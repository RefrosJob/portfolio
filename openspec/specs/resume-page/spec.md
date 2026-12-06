# resume-page Specification

## Purpose
The résumé print page: the approved one-page A4 design in the print theme, whose shared facts come from the site so there is one content source.

## Requirements

### Requirement: Print page as designed
The print page SHALL render the *Main* frame of RESUME rev 3: one A4 sheet (794 × 1123 CSS px, content at least 40px from every edge), print theme, DS `hx-cv-*` classes, self-hosted Inter, Space Grotesk and JetBrains Mono, with exactly the frame's text, in its order.

#### Scenario: Copy matches the design
- **WHEN** the built print page is opened (served over `http://localhost`)
- **THEN** its `textContent`, whitespace normalised, equals `tests/e2e/fixtures/copy/resume-main.ts` (copied from `Main.dc.html`, source case: `Profile`, not the uppercase the CSS shows), with the section headings in the order Profile, Experience, Projects, Skills, Education, Reference

#### Scenario: Print theme and fonts
- **WHEN** the print page is opened
- **THEN** the sheet's computed background is `rgb(255, 255, 255)`, the name's font family starts with `"Space Grotesk"`, every font in `document.fonts` has status `loaded` and was requested from the page's own `http://localhost` origin, and no request leaves it

#### Scenario: Fits the sheet
- **WHEN** the sheet's content is measured
- **THEN** its `scrollHeight` is at most 1123px and every text box is at least 40px inside the sheet's edges

### Requirement: Shared facts come from the site
Every fact the résumé shares with the site SHALL be a slot `data-cv="<key>"` in the print page, filled at build time from the element with the same `data-cv` key in the built site. The keys SHALL be those in design.md's key table. The build SHALL fail, naming the key, if a key is missing on the site, appears more than once, or is empty.

#### Scenario: Facts extracted
- **WHEN** `extractFacts` runs on a site HTML fixture with every key once
- **THEN** it returns each key's normalised text, the `href` for link keys, and for list keys (an element whose children are `li`) the `li` texts joined with ` · `, e.g. `Vue · TypeScript · Node.js · Java` from the Yester tag list

#### Scenario: Missing or duplicate key fails
- **WHEN** `extractFacts` runs on a fixture lacking `job.coolbet.dates`, and on one with `email` twice
- **THEN** it throws an error naming `job.coolbet.dates`, and one naming `email`

#### Scenario: Site unchanged to the eye
- **WHEN** the site's e2e suite, as it stands when this task runs, is run after the `data-cv` attributes and wrapping spans are added
- **THEN** it passes unchanged

### Requirement: Skills agree with the site
The résumé's skills SHALL be the site's landing stack chips: Core and Also together SHALL be the chips without `hx-chip--learning`, in the site's order, and Learning SHALL be the `hx-chip--learning` chips. The grouping into Core and Also is the résumé's print wording (Q-036).

#### Scenario: Same skills
- **WHEN** the print page's Core, Also and Learning lists are compared with the built site's landing chips
- **THEN** Core followed by Also equals the non-learning chips in order, and Learning equals the learning chips in order; the failure names each difference

### Requirement: No second copy of the text
Text that only the résumé has SHALL exist once, in the print page. A sentence of résumé-only text that also appears on the site SHALL be a slot instead.

#### Scenario: No duplicated sentences
- **WHEN** the print page template's text outside slots is split into sentences and list items of at least 20 characters, and each is looked up in the built site's text
- **THEN** none is found; the failure names each duplicate

### Requirement: Résumé preview port follows the site's
The résumé preview SHALL use the port from `resumePort()` in `scripts/preview-port.ts`: `RESUME_PORT` when set, otherwise the site's preview port (`PW_PORT`, default 4173) plus 7. An invalid value SHALL fail with an error naming the variable and the value. Every place that serves or opens the print page SHALL use this helper, so parallel browser-test runs in separate worktrees with distinct `PW_PORT` values never collide on the résumé preview.

#### Scenario: Default résumé port
- **WHEN** `resumePort` runs with neither `PW_PORT` nor `RESUME_PORT` set
- **THEN** it returns 4180

#### Scenario: Résumé port follows PW_PORT
- **WHEN** `resumePort` runs with `PW_PORT=4174` and `RESUME_PORT` unset
- **THEN** it returns 4181

#### Scenario: Chosen résumé port
- **WHEN** `resumePort` runs with `RESUME_PORT=5000`
- **THEN** it returns 5000, whatever `PW_PORT` is

#### Scenario: Invalid résumé port
- **WHEN** `RESUME_PORT` is `abc` or `70000`, or `PW_PORT` is `65530` with `RESUME_PORT` unset
- **THEN** `resumePort` throws an error naming the variable and the value

#### Scenario: Two runs at once with the résumé preview
- **WHEN** `PW_PORT=4174 npm run test:e2e` and `PW_PORT=4175 npm run test:e2e` run at the same time in two worktrees on one machine after this change
- **THEN** both pass
