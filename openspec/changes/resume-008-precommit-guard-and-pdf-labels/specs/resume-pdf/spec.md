## MODIFIED Requirements

### Requirement: Text PDF for ATS
The PDF SHALL contain selectable text in reading order with all fonts embedded, link annotations to the email, LinkedIn, GitHub and the site, title "Robert Efros · Résumé" and author "Robert Efros". Each section heading and each term label SHALL extract as one word, not letter by letter (RESUME rev 4, Q-041: labels are tracked 0.06em).

#### Scenario: Reading order
- **WHEN** the PDF's text is extracted
- **THEN** it starts with `Robert Efros`, contains the headings Profile, Experience, Projects, Skills, Education and Reference in that order (matched case-insensitively: the CSS prints them uppercase), and contains each job's title before its bullets

#### Scenario: Section labels extract as one word
- **WHEN** the PDF's text is extracted, and its whitespace is kept
- **THEN** each of the headings `PROFILE`, `EXPERIENCE`, `PROJECTS`, `SKILLS`, `EDUCATION`, `REFERENCE` and the term labels `AGENTIC AI`, `IN PROGRESS`, `GAMEDEV`, `CORE`, `ALSO`, `LEARNING`, `LANGUAGES` occurs as written (case-insensitive, a multi-word label's words separated by whitespace), and no label occurs only with whitespace between all of its letters (`P R O F I L E`)

#### Scenario: Letter-spaced labels fail the check
- **WHEN** the check runs on a text sample where `PROFILE` appears only as `P R O F I L E`
- **THEN** it fails, naming the label, so `resume:pdf` would exit non-zero without writing

#### Scenario: Fonts embedded
- **WHEN** the PDF's font dictionaries are listed
- **THEN** every font has an embedded font file

#### Scenario: Links
- **WHEN** the page's link annotations are listed
- **THEN** they include `mailto:` the public address, the LinkedIn and GitHub profile URLs and `https://refrosjob.github.io/portfolio/`

#### Scenario: Metadata
- **WHEN** the PDF's document info is read
- **THEN** the title is "Robert Efros · Résumé" and the author is "Robert Efros"
