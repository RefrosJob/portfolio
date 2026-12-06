# Tasks

Repo rules apply: Node 24 (`source ~/.nvm/nvm.sh && nvm use`), decoy phones built at run time (never a literal phone-like number in a tracked file outside `openspec/`), never the real phone anywhere. Run the browser gates as `AGENTS.md` says (own worktree, own `PW_PORT`).

## 1. Part 1 · Pre-commit phone guard

- [ ] 1.1 Refactor `scripts/privacy/phone-guard.ts` so the checks run over a given list of `{ path, bytes }` (design D2). Keep `trackedTextFiles`, `fileProblems`, `pdfTextProblems` and `trackedPdfProblems` behaving as now; import pdf.js only when a `.pdf` is checked. Verify `tests/unit/phone-guard.test.ts` and `tests/unit/privacy-repo.test.ts` pass unchanged.
- [ ] 1.2 Add `scripts/privacy/pre-commit.ts`: the staged files (D1: `--diff-filter=ACMR`, bytes from the index), the private file when present (`privatePath()`/`readPrivate()`), the checks, one line per problem naming the file, exit 1 on a problem or an error ("the privacy guard could not run: …"), exit 0 silently when clean.
- [ ] 1.3 Add `.githooks/pre-commit` (POSIX sh, committed with mode 100755: `git update-index --chmod=+x`): go to the top level; if `node` is missing or older than 24, source `${NVM_DIR:-$HOME/.nvm}/nvm.sh` when it exists and `nvm use` quietly; if there is still no Node 24, refuse with the D3 message; then `exec node scripts/privacy/pre-commit.ts`. Verify a commit from a shell where nvm is not loaded works.
- [ ] 1.4 Add `scripts/privacy/install-hooks.ts` (D4) and `"prepare": "node scripts/privacy/install-hooks.ts"` in `package.json`. Run `npm install` in your worktree and verify `git config core.hooksPath` prints `.githooks`.
- [ ] 1.5 Add `tests/unit/pre-commit.test.ts`. Use throwaway repositories (`mkdtemp`, `git init`, local `user.name`/`user.email`), whose `core.hooksPath` points to a directory holding a hook that runs this repo's `scripts/privacy/pre-commit.ts`, and PDFs made with pdf-lib at run time. Cover the scenarios "Staged phone refused" (a real `git commit`; `HEAD` unchanged), "Staged content, not the working tree", "Private number in another format refused" (decoy private file via `RESUME_PRIVATE`), "Staged PDF and apply name refused", "Clean commit and allowed cases pass", "Guard can't run" (a hook pointing at a missing script; a `PATH` whose `node` is a stub printing an old version, with `NVM_DIR` set to an empty directory so no nvm can help) and "Install turns the hook on" (all three cases). Verify it passes.
- [ ] 1.6 In `tests/unit/privacy-repo.test.ts`, add "Hook is tracked and executable" (`git ls-files -s .githooks/pre-commit` mode `100755`) and a check that `package.json`'s `prepare` runs `scripts/privacy/install-hooks.ts`. Verify it passes.
- [ ] 1.7 Check by hand in your worktree: stage a temporary file holding a decoy international number built in the shell (for example `printf '+%s %s %s\n' 000 1234 5678 > tmp-decoy.txt`), run `git commit`, see it refused naming the file, then remove the file. Paste the output (decoy only) in the implementation report.
- [ ] 1.8 Docs: in `README.md`, a short *Privacy hook* paragraph next to *Apply résumé*: what it checks, that `npm install` turns it on (existing clones: run it once), that it fails closed, and that CI still runs the full guard. In `AGENTS.md`, add under Hard constraints: "Never bypass the pre-commit privacy hook (`--no-verify`); if it refuses a commit, fix or unstage the file.", and add `.githooks/` (the pre-commit privacy hook, turned on by `npm install`) to the Layout section and the hook files to its `scripts/privacy/` entry. (The apply build and `scripts/privacy/` lines are already there.) `tests/unit/docs-rules.test.ts` must still pass.

## 2. Part 2 · One-word section labels in the PDF

- [ ] 2.1 Run `npm run ds:sync -- "/mnt/f/Dev/ProjectSpec/Portfolio and Claude Resume artifact/Design/system/project" --version 1796591330-927a`. Verify `diff design-system/bundle.css "<vault>/Design/system/project/components/bundle.css"` and the same for `tokens.json` print nothing, `design-system/SOURCE.md` shows the new version, and `npm run ds` plus the golden token test pass. The only CSS change expected is `.hx-cv__h` letter-spacing `0.06em`.
- [ ] 2.2 Add `labelWordProblems` to `scripts/resume/pdf-checks.ts` (D5), with the term labels as a constant next to `HEADINGS`, and run it wherever `readingOrderProblems` runs, so `resume:pdf` refuses to write when it fails.
- [ ] 2.3 In `tests/unit/resume-pdf.test.ts`, add "Section labels extract as one word" (on the committed `public/resume.pdf`) and "Letter-spaced labels fail the check" (a text sample with `P R O F I L E`, the failure names `PROFILE`). Before regenerating the PDF, confirm the first test fails on the old PDF; note it in the report.
- [ ] 2.4 Run `npm run resume:pdf` and commit `public/resume.pdf`. Verify `tests/unit/resume-pdf.test.ts`, `tests/e2e/resume-page.spec.ts` and `tests/e2e/resume-current.spec.ts` pass. Add a screenshot of the print page's Profile heading to the report; it must match RESUME rev 4's *Main* frame.

## 3. Part 3 · Spec wording

- [ ] 3.1 Nothing to build: confirm that `tests/e2e/resume-page.spec.ts` "Print theme and fonts" checks what the modified scenario says, and that `phone-guard.test.ts` covers "Private number in a tracked PDF" and "Apply résumé tracked" (both from RESUME-FIX-001). Name the tests in the report.

## 4. Gates

- [ ] 4.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass. Run `npm run test:lighthouse` too, since the résumé CSS changed: it passes.
