# RESUME-007 — Apply version and phone privacy guard

## Why

The private apply version of the résumé (with the phone, never committed) and the guard that keeps the phone out of the repository and the public PDF.

This change replaces RESUME-003 (PC-004 consolidation, user request 2026-12-06) with its full content unchanged; a reference to an old ID says where that work lives now.

| Part | Was | Title |
|---|---|---|
| 1 | RESUME-003 (`resume-003-apply-version-and-privacy-guard`) | Apply version and privacy guard |

### Part 1 · Apply version and privacy guard (was RESUME-003)

For applications Robert needs the same résumé with his phone number (R3), but the number must never be committed, deployed or shown publicly (Q-029, R4). This task adds the local apply build and a guard that fails when a phone number appears in the repository or the public PDF.

## What Changes

### Part 1 · Apply version and privacy guard (was RESUME-003)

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
- `resume-apply`: the local apply résumé and the privacy guard around the phone. (part 1)

### Modified Capabilities
None.

## Impact

### Part 1 · Apply version and privacy guard (was RESUME-003)

- `resume/index.html` (a `data-cv-private="phone"` slot after the email, removed in the public build), `vite.resume.config.ts` (variant), new `scripts/resume/private.ts`, `scripts/privacy/phone-guard.ts`; script `resume:apply`; `.gitignore`.
- Tests: `tests/unit/resume-private.test.ts`, `tests/unit/phone-guard.test.ts`, `tests/unit/privacy-repo.test.ts`.

## Pipeline

- Task ID: RESUME-007
- Epic: [[Epics/RESUME]]
- Design:
  - Part 1: RESUME rev 3, *Apply* frame (`Apply.dc.html`: the phone item after the email, class `s-ph`)
- Design docs:
  - Part 1: [[Features/RESUME/resume]] (Two versions), [[Epics/RESUME]] (R3, R4; Acceptance 3, 4), Q-029
- Depends on: RESUME-006
- Size: M
- Split: Builds on RESUME-006's print page and PDF pipeline, so it lands after it.
- Test suites:
  - Part 1: Vitest `tests/unit/resume-private.test.ts`, `tests/unit/phone-guard.test.ts`, `tests/unit/privacy-repo.test.ts`
