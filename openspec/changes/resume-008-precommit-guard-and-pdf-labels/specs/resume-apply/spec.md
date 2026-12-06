## MODIFIED Requirements

### Requirement: Privacy guard
`npm test` SHALL fail if a tracked text file contains an international phone number, if any tracked PDF's text contains a phone-like number, if a tracked `.pdf` can't have its text checked (a broken PDF, or a binary file with no `%PDF` header), if any tracked file is named like the apply output (`Robert-Efros-Resume.pdf`), or, when the private file exists, if its phone's significant digits appear in any tracked file or any tracked PDF's text in any formatting. Each problem SHALL name the file. Significant digits are the phone's digits after its country code (the digits between `+` and the first separator); they match when they occur in order with only spaces, dashes, dots or parentheses between them. Ignored paths (`resume.private.json`, `out/`) SHALL be listed in `.gitignore`.

#### Scenario: Patterns
- **WHEN** `findPhones` checks `call +372 5555 5555`, `+1 (555) 010-9999`, `2019 → 2021`, `viewBox="0 0 1200 630"` and `linkedin.com/in/robert-efros-67ab95217` with the international pattern `/\+\d{1,3}[\s-]?\(?\d[\d\s()-]{5,}\d/`
- **THEN** it reports the first two and none of the others

#### Scenario: Repository clean
- **WHEN** the guard runs over `git ls-files`, skipping `package-lock.json` for every check, `openspec/` for the pattern check only, and binary files other than PDFs for the text check
- **THEN** it finds no international phone number in a text file and no phone-like number in any tracked PDF's text, and with a private file present, no tracked file (including `openspec/`) and no tracked PDF contains its digits

#### Scenario: Private number in another format
- **WHEN** a decoy private file holds `+000 1234 5678`, and a temporary tracked file contains `1234-5678`, and separately one contains `(1234) 5678`
- **THEN** the guard fails each time, naming the file

#### Scenario: Private number in the public PDF text
- **WHEN** the exact-digits check runs with the decoy above on a public-PDF text sample containing `12 34 56 78`
- **THEN** it fails, naming the public PDF

#### Scenario: Private number in a tracked PDF
- **WHEN** a throwaway repository tracks a PDF at a path other than `public/resume.pdf` (made at run time) whose text holds a decoy international number, and separately one holding the decoy's digits in another format with the decoy private file present
- **THEN** the guard fails each time, naming that PDF; a clean tracked PDF passes

#### Scenario: Apply résumé tracked
- **WHEN** a throwaway repository tracks a file named `Robert-Efros-Resume.pdf`, whatever it holds
- **THEN** the guard fails, saying the apply résumé must never be tracked

#### Scenario: Ignored paths
- **WHEN** `git check-ignore resume.private.json out/apply/Robert-Efros-Resume.pdf build/resume-apply/index.html` runs
- **THEN** all three are ignored

## ADDED Requirements

### Requirement: Pre-commit guard
A versioned pre-commit hook SHALL run the privacy guard's checks on the staged content (the git index, not the working tree) of every added, copied, modified or renamed file, and SHALL refuse the commit, listing each problem with its file, when a check fails. The checks are the Privacy guard's: the international pattern on text files (not under `openspec/`), the private phone's significant digits in any file when the private file exists, the text of every staged `.pdf`, and any file named like the apply output. When `node` on the `PATH` is missing or older than 24, the hook SHALL first try the user's nvm. If the checks can't run, the hook SHALL refuse the commit and say why. Installing dependencies (`npm install`, `npm ci`) SHALL turn the hook on for the clone, and SHALL never fail because of it.

#### Scenario: Staged phone refused
- **WHEN** in a throwaway repository with the hook on, a file holding `+000 1234 5678` (built at run time) is staged and `git commit` runs
- **THEN** the commit fails, the output names the file, and `HEAD` is unchanged

#### Scenario: Staged content, not the working tree
- **WHEN** a file holding a decoy international number is staged and then cleaned in the working tree without restaging, and separately a clean file is staged and then given a decoy number in the working tree only
- **THEN** the first commit is refused and the second succeeds

#### Scenario: Private number in another format refused
- **WHEN** a decoy private file (via `RESUME_PRIVATE`) holds `+000 1234 5678` and a staged file contains `1234-5678`, including one under `openspec/`
- **THEN** the commit is refused, naming the file

#### Scenario: Staged PDF and apply name refused
- **WHEN** a staged PDF (made at run time) has a decoy international number in its text, and separately a staged file is named `Robert-Efros-Resume.pdf`
- **THEN** each commit is refused, naming the file

#### Scenario: Clean commit and allowed cases pass
- **WHEN** a clean text file and a clean PDF are staged, a file under `openspec/` holds a decoy international number without a private file, or a file holding a decoy number is deleted
- **THEN** the commit succeeds

#### Scenario: Guard can't run
- **WHEN** the hook runs and the guard can't: the guard script is missing, or no Node 24 is found (`node` missing or older on the `PATH`, and no nvm that provides it)
- **THEN** the commit is refused with a message saying the guard could not run

#### Scenario: Install turns the hook on
- **WHEN** the install step runs in a git work tree with no `core.hooksPath`, again outside any git work tree, and again where `core.hooksPath` is already set to another value
- **THEN** the first sets `core.hooksPath` to `.githooks`; the second exits 0 and changes nothing; the third exits 0, leaves the value and prints a warning naming it

#### Scenario: Hook is tracked and executable
- **WHEN** `git ls-files -s .githooks/pre-commit` runs in the repository
- **THEN** the file is tracked with mode `100755`
