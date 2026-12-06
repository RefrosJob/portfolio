# Spec Delta

## Purpose
The résumé print page: the approved one-page A4 design in the print theme, whose shared facts come from the site so there is one content source.

## ADDED Requirements

### Requirement: Print page as designed
The print page SHALL render the *Main* frame of RESUME rev 3: one A4 sheet (794 × 1123 CSS px, content at least 40px from every edge), print theme, DS `hx-cv-*` classes, self-hosted Inter, Space Grotesk and JetBrains Mono, with exactly the frame's text, in its order.

#### Scenario: Copy matches the design
- **WHEN** the built print page is opened
- **THEN** its text equals `tests/e2e/fixtures/copy/resume-main.ts` (copied from `Main.dc.html`), section headings in the order Profile, Experience, Projects, Skills, Education, Reference

#### Scenario: Print theme and fonts
- **WHEN** the print page is opened
- **THEN** the sheet's computed background is `rgb(255, 255, 255)`, the name's font family starts with `"Space Grotesk"`, all fonts load from the page's own origin, and no request leaves it

#### Scenario: Fits the sheet
- **WHEN** the sheet's content is measured
- **THEN** its `scrollHeight` is at most 1123px and every text box is at least 40px inside the sheet's edges

### Requirement: Shared facts come from the site
Every fact the résumé shares with the site SHALL be a slot `data-cv="<key>"` in the print page, filled at build time from the element with the same `data-cv` key in the built site. The keys SHALL be those in design.md's key table. The build SHALL fail, naming the key, if a key is missing on the site, appears more than once, or is empty.

#### Scenario: Facts extracted
- **WHEN** `extractFacts` runs on a site HTML fixture with every key once
- **THEN** it returns each key's normalised text (or `href` for link keys)

#### Scenario: Missing or duplicate key fails
- **WHEN** `extractFacts` runs on a fixture lacking `job.coolbet.dates`, and on one with `email` twice
- **THEN** it throws an error naming `job.coolbet.dates`, and one naming `email`

#### Scenario: Site unchanged to the eye
- **WHEN** the site's copy and layout tests (SITE-005 to SITE-014) run after the `data-cv` attributes are added
- **THEN** they pass unchanged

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
