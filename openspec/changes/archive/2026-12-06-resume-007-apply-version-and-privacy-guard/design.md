# Design

## How to work through this change

Implement the parts in order. Each part keeps its own context, decisions and risks below. Commit after each part (a natural point for a context relay), with that part's own verify steps from `tasks.md` passing. The repo gates run once at the end, in the last section of `tasks.md`.

## Part 1 · Apply version and privacy guard (was RESUME-003)

### Context

The *Apply* frame equals *Main* plus one contact item after the email, `<li><span class="s-ph">+372 [phone]</span></li>` (a placeholder in the design; the real value never leaves Robert's machine). RESUME-002 (now RESUME-006, part 3)'s `pdf.ts` and checks print and verify a print page.

### Decisions

- **Variant:** `RESUME_VARIANT=apply` makes the print-page plugin read the private file (`scripts/resume/private.ts`: `readPrivate(path)` validates the JSON and returns the phone or throws with the messages in the spec) and fill the `data-cv-private="phone"` item. For the public variant, the plugin removes that item and never calls `readPrivate`. Output for apply: `build/resume-apply/`, then `out/apply/Robert-Efros-Resume.pdf`.
- **Tests never use a real phone:** tests write a decoy private file to a temp folder at run time and point `RESUME_PRIVATE` at it. No phone-shaped string is committed in tests: the decoys are built from parts at run time (e.g. `['+000', '0000', '0000'].join(' ')`), so the repository guard doesn't trip on them.
- **Guard patterns:** in tracked files, only international numbers (with `+`): a looser pattern there would trip on SVG data and version numbers, and a phone is written internationally on the résumé. In the public PDF's text, the looser `/\+?\d[\d\s-]{6,}\d/` (no markup there). The exact-digits check, when the private file exists, catches any format.
- **Exact-digits match:** `readPrivate` returns the phone; the guard drops the `+` and the country code, which is the digits between `+` and the first separator (`readPrivate` requires the phone in international form with a separator after the country code, e.g. `+372 5555 5555`) and builds a regex of the remaining digits with `[\s().-]*` between them. That catches `1234-5678`, `(1234) 5678` and `12 34 56 78` alike.
- **Where R4 is enforced:** the epic says "the build fails". The guard runs in `npm test`, which CI runs on every pull request, and every change reaches the integration branch through a CI-gated pull request; `resume:pdf` also refuses to write a public PDF that contains a phone-like number (RESUME-002 (now RESUME-006, part 3)). That meets R4 without making `npm run build` depend on git.
- **Scope of "tracked files":** `git ls-files`, skipping files with a NUL byte in the first 8 KB and `package-lock.json` (hashes, no content). The pattern check also skips `openspec/`, whose specs quote decoy numbers as test examples (e.g. `+372 5555 5555`). The exact-digits check, which only the real number trips, covers `openspec/` too.

### Risks / Trade-offs

- [CI has no private file] → the exact-digits check runs only locally, where the file exists; the pattern checks run everywhere.
- [Robert commits the private file by mistake under another name] → the pattern check catches an international number in any tracked file.
