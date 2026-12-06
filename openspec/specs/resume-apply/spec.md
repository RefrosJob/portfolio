# resume-apply Specification

## Purpose
The apply résumé, with the phone, built only on Robert's machine from an untracked file, and the guard that keeps the phone out of the repository and the public PDF.

## Requirements

### Requirement: Apply build
`npm run resume:apply` SHALL read the phone from `resume.private.json` (path overridable by `RESUME_PRIVATE`), render the *Apply* variant with the phone as a contact item right after the email, and write one A4 page to `out/apply/Robert-Efros-Resume.pdf`, with the public PDF's page, fonts, reading-order, links and metadata checks (not its no-phone check), plus a check that the PDF's text contains the phone.

#### Scenario: Apply variant
- **WHEN** the apply variant is rendered with a private file holding `+000 0000 0000`
- **THEN** the contact list has the phone item directly after the email item, with class `s-ph`, and the rest of the text equals the public page's

#### Scenario: Missing private file
- **WHEN** `resume:apply` runs and the private file doesn't exist
- **THEN** it exits non-zero with a message naming the file, its expected shape `{ "phone": "…" }`, and that it must never be committed; nothing is written

#### Scenario: Invalid private file
- **WHEN** the private file isn't JSON, or `phone` is missing, has fewer than 7 digits, or isn't in international form `+<country code><space or dash><number>` (e.g. `+37255555555`)
- **THEN** it exits non-zero naming the problem

### Requirement: Public build never reads the phone
The public print page and PDF SHALL be built without reading the private file.

#### Scenario: Decoy phone not used
- **WHEN** the public print page is rendered while a private file holding `+000 0000 0000` exists at `RESUME_PRIVATE`
- **THEN** its HTML contains no `0000 0000` and no phone item

### Requirement: Privacy guard
`npm test` SHALL fail if a tracked text file contains an international phone number, if the public PDF's text contains a phone-like number, or, when the private file exists, if its phone's significant digits appear in any tracked file or the public PDF in any formatting. Significant digits are the phone's digits after its country code (the digits between `+` and the first separator); they match when they occur in order with only spaces, dashes, dots or parentheses between them. Ignored paths (`resume.private.json`, `out/`) SHALL be listed in `.gitignore`.

#### Scenario: Patterns
- **WHEN** `findPhones` checks `call +372 5555 5555`, `+1 (555) 010-9999`, `2019 → 2021`, `viewBox="0 0 1200 630"` and `linkedin.com/in/robert-efros-67ab95217` with the international pattern `/\+\d{1,3}[\s-]?\(?\d[\d\s()-]{5,}\d/`
- **THEN** it reports the first two and none of the others

#### Scenario: Repository clean
- **WHEN** the guard runs over `git ls-files`, skipping binary files and `package-lock.json` for both checks, and `openspec/` for the pattern check only
- **THEN** it finds no international phone number, and with a private file present, no tracked file (including `openspec/`) contains its digits

#### Scenario: Private number in another format
- **WHEN** a decoy private file holds `+000 1234 5678`, and a temporary tracked file contains `1234-5678`, and separately one contains `(1234) 5678`
- **THEN** the guard fails each time, naming the file

#### Scenario: Private number in the public PDF text
- **WHEN** the exact-digits check runs with the decoy above on a public-PDF text sample containing `12 34 56 78`
- **THEN** it fails, naming the public PDF

#### Scenario: Ignored paths
- **WHEN** `git check-ignore resume.private.json out/apply/Robert-Efros-Resume.pdf build/resume-apply/index.html` runs
- **THEN** all three are ignored
