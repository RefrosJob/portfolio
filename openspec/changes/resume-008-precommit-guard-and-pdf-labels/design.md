## Context

- `scripts/privacy/phone-guard.ts` (RESUME-007, widened by RESUME-FIX-001) has the checks: `findPhones`, `fileProblems` (text files), `pdfTextProblems`, `trackedPdfProblems` (every tracked `.pdf`, fail closed, apply name). Its file source is `git ls-files` plus the working tree, and `tests/unit/privacy-repo.test.ts` runs it in `npm test`.
- The private file is `resume.private.json` (git-ignored) or `RESUME_PRIVATE`; `scripts/resume/private.ts` (`privatePath`, `readPrivate`) reads it.
- Agents work in git worktrees that share the main clone's `.git/config`, so one `core.hooksPath` covers every worktree. The path is relative and resolves against each worktree's root.
- The vendored DS differs from DS `1796591330-927a` in one line: `.hx-cv__h` letter-spacing `0.1em` → `0.06em`. `.hx-cv__grid dt` is already `0.06em`.
- `readingOrderProblems` in `scripts/resume/pdf-checks.ts` strips all whitespace before matching, so it can't see "P R O F I L E".

## Goals / Non-Goals

**Goals:**
- Stop a commit holding the phone before it leaves the machine, with the exact-digits check that CI can't run.
- Share one implementation of the checks between the staged-content hook and the repository guard.
- Make the section labels extract as words, and keep them that way with a check.

**Non-Goals:**
- A pre-push hook, a CI secret holding the phone, or history scanning.
- Hook managers (husky, lefthook): one shell file and a `prepare` script are enough, and add no dependency.
- Any change to the site's styles.

## Decisions

### D1 · Check the index, not the working tree
The hook reads the staged blobs: `git diff --cached --name-only -z --diff-filter=ACMR` for the paths, `git show :<path>` (or `git cat-file blob :<path>`) for the bytes. What git will commit is what is checked, so a file staged dirty and then cleaned in the working tree is still refused. Deleted files have nothing to check.

### D2 · One set of checks, two file sources
Refactor `phone-guard.ts` so the checks take a list of `{ path, bytes }`: one source is the tracked files (`git ls-files` + the working tree, as now), the other the staged files (D1). `trackedTextFiles`, `fileProblems` and `trackedPdfProblems` keep their behaviour and signatures, or keep thin wrappers with the same names, so `privacy-repo.test.ts` and `phone-guard.test.ts` pass unchanged. pdf.js is imported only when there is a `.pdf` to read, so a commit without PDFs stays fast.

### D3 · Hook layout
- `.githooks/pre-commit` (POSIX `sh`, mode 100755): `cd` to `git rev-parse --show-toplevel`. Node 24 is not on the default `PATH` here (it comes from nvm, `AGENTS.md`), so when `node` is missing or older than 24 the hook sources `${NVM_DIR:-$HOME/.nvm}/nvm.sh` if it exists and runs `nvm use` quietly (the repo's `.nvmrc`). If there is still no Node 24, it prints why ("the privacy hook needs Node 24: source ~/.nvm/nvm.sh && nvm use") and exits 1. Then `exec node scripts/privacy/pre-commit.ts`.
- `scripts/privacy/pre-commit.ts`: reads the private file when it exists (`privatePath()`; an invalid private file is an error, so the commit is refused and the message says to fix the file), runs the checks over the staged files, prints each problem and exits 1, or exits 0 silently. It is type-checked by `tsconfig.node.json` like the other scripts.
- Fail closed everywhere: an exception in the script exits non-zero with "the privacy guard could not run: …".
- The message on a refusal says to unstage or fix the file. It does not mention `--no-verify`.

### D4 · Turning it on
- `package.json` `"prepare": "node scripts/privacy/install-hooks.ts"`.
- `install-hooks.ts`:
  - outside a git work tree (`git rev-parse --is-inside-work-tree` fails, or git is missing): exit 0, print nothing
  - no local `core.hooksPath`: set it to `.githooks`
  - local value already `.githooks`: nothing
  - another value: leave it, print a warning naming it and how to switch, exit 0
- It never exits non-zero, so `npm ci` in CI and in the deploy workflow is unaffected. In CI it just sets a config value in the runner's checkout.
- Robert's existing clone gets the hook on the next `npm install` (or `npm ci`). README says so.

### D5 · One-word labels
- `npm run ds:sync -- "<vault>/Design/system/project" --version 1796591330-927a` brings the `0.06em` line. `npm run ds` regenerates the CSS; then `npm run resume:pdf` writes a new `public/resume.pdf`, committed.
- Add `labelWordProblems(text)` to `pdf-checks.ts`, run in the same list as `readingOrderProblems` (so `resume:pdf` refuses to write when it fails). For each label: normalise runs of whitespace to one space, upper-case, and require the label itself as a substring. Report a label that is found only spaced out (`P R O F I L E`), or not at all, by name.
- The term labels are the `dt` texts of the print page. Take them from a constant next to `HEADINGS`, not from the page, so the check is independent of the build.

## Risks / Trade-offs

- [The hook slows commits] → Only staged files are read; pdf.js loads only for a staged PDF. Expected well under a second for a normal commit.
- [A GUI git client without Node 24 on its `PATH` can't commit] → It fails closed with a message saying so. That is deliberate for a privacy guard. Robert commits from WSL, where Node 24 is set up through nvm; the hook loads nvm itself when `node` is missing or too old (D3), so a plain shell works.
- [Anyone can bypass a client hook with `--no-verify`] → CI's repository guard stays the backstop. `AGENTS.md` forbids agents to bypass the hook.
- [A false positive blocks a legitimate commit] → The patterns are the repository guard's, already tuned (SVG data, version numbers, CSS code points pass). `openspec/` is skipped for the pattern check, as in the guard.
- [Another pdf.js version spaces the labels differently] → The check runs on the committed PDF in `npm test` and before every `resume:pdf` write, so a regression shows at once.

## Migration Plan

Merge, then `npm install` once in the main clone. No data migration. Rollback: `git config --unset core.hooksPath` and revert the change.
