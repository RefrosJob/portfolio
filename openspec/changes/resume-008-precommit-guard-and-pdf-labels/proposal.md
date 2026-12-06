# RESUME-008 — Pre-commit phone guard and one-word PDF labels

## Why

The RESUME epic review (REVIEW-RESUME-1) left two follow-ups that change behaviour, and one spec wording fix. This task carries them.

1. **The phone guard runs too late** (F2; the user chose a pre-commit hook, 2026-12-06). Today the guard runs only in `npm test`. In CI, that is after a push to a public repository. CI also has no private file, so the exact-digits check never runs there, and that check is the only one that catches a phone written in a local format. Nothing checks a commit before it leaves Robert's machine.
2. **Section labels extract letter by letter** (F4, design Q-041, RESUME design rev 4). At 0.1em tracking, pdf.js extracts the print page's section headings as "P R O F I L E", which may confuse an ATS. Design re-tracked `hx-cv__h` to 0.06em (DS `1796591330-927a`). Nothing tests this today: the reading-order check strips whitespace before matching.
3. **A scenario says more than the test checks** (F5). "Print theme and fonts" requires every font in `document.fonts` to be `loaded`. The page imports the site's shared `fonts.css`, so faces it never renders stay `unloaded`, and the test rightly checks what matters instead.

The spec also catches up with RESUME-FIX-001 (PR #26), which made the guard check the text of every tracked PDF, not only `public/resume.pdf`.

## What Changes

### Part 1 · Pre-commit phone guard (F2)

- A versioned git hook, `.githooks/pre-commit`, runs the phone guard on the **staged** content (the index, not the working tree) before every commit:
  - the international-number pattern on staged text files (`openspec/` skipped, as in the repo guard)
  - when the private file exists, the phone's significant digits in any staged file, `openspec/` included
  - the extracted text of every staged `.pdf` (the same checks as the repo guard), and a refusal of any staged file named like the apply output
- On a problem the commit is refused, and each problem names the file. Deletions are ignored.
- If the guard can't run (no Node 24, a crash), the hook fails closed with a message saying why.
- An npm `prepare` script points `core.hooksPath` at `.githooks`, so `npm install`/`npm ci` turns the hook on. It never fails the install: outside a git work tree it does nothing, and it leaves an existing different `core.hooksPath` alone with a warning.
- `npm test` and CI keep the full repository guard as the backstop.
- README and `AGENTS.md`: the hook, how it is turned on, and that agents never bypass it (`--no-verify`).

### Part 2 · One-word section labels in the PDF (F4, Q-041)

- Re-sync the vendored design system to DS `1796591330-927a` (`hx-cv__h` letter-spacing 0.1em → 0.06em). Regenerate and commit `public/resume.pdf`.
- A new PDF check: each section heading (Profile, Experience, Projects, Skills, Education, Reference) and each Skills/term label (`dt`) extracts as one word, matched **without** removing whitespace. `resume:pdf` runs it before it writes, and the unit tests run it on the committed PDF.

### Part 3 · Spec wording (F5, FIX-001)

- `resume-page` "Print theme and fonts" says what the test checks.
- `resume-apply` "Privacy guard" covers every tracked PDF and the apply file name, as RESUME-FIX-001 built.

Out of scope:
- A pre-push hook, or server-side scanning: pre-commit plus CI covers the gap the review found.
- Changing the print design beyond Q-041, or the site's letter-spacing.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `resume-apply`: Privacy guard (every tracked PDF; spec catches up with FIX-001), and a new Pre-commit guard requirement. (parts 1, 3)
- `resume-pdf`: Text PDF for ATS gains the one-word-label scenario. (part 2)
- `resume-page`: Print page as designed cites rev 4, and "Print theme and fonts" matches the test. (parts 2, 3)

## Impact

- Part 1: new `.githooks/pre-commit` (executable), new `scripts/privacy/pre-commit.ts` and `scripts/privacy/install-hooks.ts`; `scripts/privacy/phone-guard.ts` (checks over a given file list, so the staged and tracked sources share them); `package.json` (`prepare`); `README.md`, `AGENTS.md`. Tests: new `tests/unit/pre-commit.test.ts`; `tests/unit/privacy-repo.test.ts` (hook file tracked and executable).
- Part 2: `design-system/bundle.css`, `design-system/SOURCE.md` (via `npm run ds:sync`), `scripts/resume/pdf-checks.ts`, `public/resume.pdf`. Tests: `tests/unit/resume-pdf.test.ts`.
- Part 3: specs only, no code.
- Every contributor's clone (and every agent worktree, which shares `.git/config`) gets the hook after `npm install`. A commit that holds a phone-like number is refused locally.

## Pipeline

- Task ID: RESUME-008
- Epic: [[Epics/RESUME]]
- Design:
  - Part 1: Not applicable — local tooling, nothing visible.
  - Part 2: RESUME rev 4, *Main* frame section labels (`hx-cv__h` tracked 0.06em, Q-041; DS `1796591330-927a`).
  - Part 3: RESUME rev 4, *Main* frame (fonts: Inter, Space Grotesk, JetBrains Mono).
- Design docs:
  - [[Features/RESUME/resume]] (section labels, Two versions), [[Epics/RESUME]] (R2, R3, R4), Q-029, Q-041; review: Reviews/REVIEW-RESUME-1/r1-reconciled.md (F2, F4, F5)
- Depends on: RESUME-007, RESUME-FIX-001 (both merged)
- Size: M
- Split: The epic's only open task. It is added work after the epic review (user decision on F2, design rev 4 for F4), so it is a second batch. Its parts are small and land together.
- Test suites:
  - Part 1: Vitest `tests/unit/pre-commit.test.ts` (new), `tests/unit/privacy-repo.test.ts`, `tests/unit/phone-guard.test.ts` (unchanged, must still pass)
  - Part 2: Vitest `tests/unit/resume-pdf.test.ts`; Playwright `tests/e2e/resume-page.spec.ts` and `resume-current.spec.ts` (unchanged, must still pass with the re-synced CSS and the new PDF)
  - Part 3: Not applicable — spec wording only; the existing `resume-page.spec.ts` "Print theme and fonts" already checks the new wording
