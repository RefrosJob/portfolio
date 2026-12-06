# resume-pdf Specification

## Purpose
The public résumé PDF: one A4 page of real, selectable text with working links, made from the print page and served by the site.

## Requirements

### Requirement: One A4 page
`npm run resume:pdf` SHALL print the public print page to `public/resume.pdf` as exactly one A4 page, and SHALL fail, writing nothing, if the content overflows the sheet, the PDF has more than one page, or its text contains a phone-like number.

#### Scenario: Page size and count
- **WHEN** the committed `public/resume.pdf` is read
- **THEN** it has 1 page of 595 × 842 pt (±1)

#### Scenario: Overflow fails the build
- **WHEN** `resume:pdf` runs on a print page with extra paragraphs added in a test (the `RESUME_TEST_OVERFLOW=1` hook appends them)
- **THEN** it exits non-zero with a message that the résumé is longer than one page, and `public/resume.pdf` is unchanged

#### Scenario: Phone refuses the write
- **WHEN** `noPhone` runs on a PDF text sample containing `+000 1234 5678` (built at run time)
- **THEN** it fails, so `resume:pdf` would exit non-zero without writing

### Requirement: Text PDF for ATS
The PDF SHALL contain selectable text in reading order with all fonts embedded, link annotations to the email, LinkedIn, GitHub and the site, title "Robert Efros · Résumé" and author "Robert Efros".

#### Scenario: Reading order
- **WHEN** the PDF's text is extracted
- **THEN** it starts with `Robert Efros`, contains the headings Profile, Experience, Projects, Skills, Education and Reference in that order (matched case-insensitively: the CSS prints them uppercase), and contains each job's title before its bullets

#### Scenario: Fonts embedded
- **WHEN** the PDF's font dictionaries are listed
- **THEN** every font has an embedded font file

#### Scenario: Links
- **WHEN** the page's link annotations are listed
- **THEN** they include `mailto:` the public address, the LinkedIn and GitHub profile URLs and `https://refrosjob.github.io/portfolio/`

#### Scenario: Metadata
- **WHEN** the PDF's document info is read
- **THEN** the title is "Robert Efros · Résumé" and the author is "Robert Efros"

### Requirement: Served and current
The committed PDF SHALL be served at `/portfolio/resume.pdf` and SHALL match the current print page. It SHALL contain no phone-like number.

#### Scenario: Served by the site
- **WHEN** the built site is served and `/portfolio/resume.pdf` is requested
- **THEN** the response is 200 with content type `application/pdf`

#### Scenario: Not stale
- **WHEN** the browser test compares the PDF's extracted text with the print page's `innerText`, both with all whitespace removed
- **THEN** they are equal; otherwise the failure says to run `npm run resume:pdf`

#### Scenario: No phone in the public PDF
- **WHEN** the PDF's text is scanned with `/\+?\d[\d\s-]{6,}\d/`
- **THEN** there is no match
