# Tasks

## 1. Apply build

- [ ] 1.1 Add `.gitignore` entries, `scripts/resume/private.ts`, the phone slot and the variant handling, and the `resume:apply` script; add `tests/unit/resume-private.test.ts` for "Apply variant", "Missing private file", "Invalid private file" and "Decoy phone not used"; verify it passes
- [ ] 1.2 Run `resume:apply` with a decoy private file; verify one A4 page in `out/apply/` that matches the *Apply* frame (screenshot in the implementation report, with the decoy)

## 2. Guard

- [ ] 2.1 Implement `scripts/privacy/phone-guard.ts` (`findPhones`) and `tests/unit/phone-guard.test.ts` for "Patterns", "Private number in another format" (temporary files in a temp git index or a fixture list, never committed) and "Private number in the public PDF text"; verify it passes
- [ ] 2.2 Add `tests/unit/privacy-repo.test.ts` for "Repository clean" and "Ignored paths"; verify it passes, and that a temporary tracked file with `+372 5555 5555` makes it fail (then remove it)

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
