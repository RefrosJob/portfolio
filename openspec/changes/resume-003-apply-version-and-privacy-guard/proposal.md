# RESUME-003 — Apply version and privacy guard

## Why

For applications Robert needs the same résumé with his phone number (R3), but the number must never be committed, deployed or shown publicly (Q-029, R4). This task adds the local apply build and a guard that fails when a phone number appears in the repository or the public PDF.

## What Changes

- An untracked `resume.private.json` (`{ "phone": "…" }`, listed in `.gitignore`) holds the phone.
- `npm run resume:apply` builds the *Apply* variant, which puts the phone after the email in the contact line, and prints it to `out/apply/Robert-Efros-Resume.pdf` (`out/` git-ignored). It runs the same one-page and text checks as the public PDF. Without the private file it stops with a clear message.
- The public build never reads the private file.
- Privacy guard, in `npm test`:
  - no international phone number in any tracked text file
  - no phone-like number in the public PDF
  - when the private file exists locally, its digits appear in no tracked file and not in the public PDF
- `.gitignore` entries for the private file and `out/`.

Out of scope:
- Storing the phone anywhere else (environment, CI secrets): the apply build is local only.

## Capabilities

### New Capabilities
- `resume-apply`: the local apply résumé and the privacy guard around the phone.

### Modified Capabilities
None.

## Impact

- `resume/index.html` (a `data-cv-private="phone"` slot after the email, removed in the public build), `vite.resume.config.ts` (variant), new `scripts/resume/private.ts`, `scripts/privacy/phone-guard.ts`; script `resume:apply`; `.gitignore`.
- Tests: `tests/unit/resume-private.test.ts`, `tests/unit/phone-guard.test.ts`, `tests/unit/privacy-repo.test.ts`.

## Pipeline

- Task ID: RESUME-003
- Epic: [[Epics/RESUME]]
- Design: RESUME rev 3, *Apply* frame (`Apply.dc.html`: the phone item after the email, class `s-ph`)
- Design docs: [[Features/RESUME/resume]] (Two versions), [[Epics/RESUME]] (R3, R4; Acceptance 3, 4), Q-029
- Depends on: RESUME-002
- Size: M
- Test suites: Vitest `tests/unit/resume-private.test.ts`, `tests/unit/phone-guard.test.ts`, `tests/unit/privacy-repo.test.ts`
