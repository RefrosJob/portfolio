## MODIFIED Requirements

### Requirement: Print page as designed
The print page SHALL render the *Main* frame of RESUME rev 4: one A4 sheet (794 × 1123 CSS px, content at least 40px from every edge), print theme, DS `hx-cv-*` classes, self-hosted Inter, Space Grotesk and JetBrains Mono, with exactly the frame's text, in its order.

#### Scenario: Copy matches the design
- **WHEN** the built print page is opened (served over `http://localhost`)
- **THEN** its `textContent`, whitespace normalised, equals `tests/e2e/fixtures/copy/resume-main.ts` (copied from `Main.dc.html`, source case: `Profile`, not the uppercase the CSS shows), with the section headings in the order Profile, Experience, Projects, Skills, Education, Reference

#### Scenario: Print theme and fonts
- **WHEN** the print page is opened
- **THEN** the sheet's computed background is `rgb(255, 255, 255)`, the name's font family starts with `"Space Grotesk"`, no face in `document.fonts` has status `error`, the faces with status `loaded` are exactly Inter, JetBrains Mono and Space Grotesk (faces the page never renders, from the site's shared `fonts.css`, stay `unloaded`), at least one `.woff2` was requested, and every request goes to the page's own `http://localhost` origin

#### Scenario: Fits the sheet
- **WHEN** the sheet's content is measured
- **THEN** its `scrollHeight` is at most 1123px and every text box is at least 40px inside the sheet's edges
