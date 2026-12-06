# Tasks

## 1. Page checks

- [ ] 1.1 Write `tests/e2e/page-quality.spec.ts` for "Every block reveals", "Reveals end visible", "Visible without the animation", "No running animations", "Full-page axe", "Keyboard reach", "Images described" and "No horizontal scroll anywhere"; fix what fails within the design; verify it passes on both projects
- [ ] 1.2 Add "Targets are large enough"; fix small targets without visible change, starting with the nav brand and the footer "Back to top ↑" (design.md, Known failures); put any that need a visible change in the test's exemption list (comment citing the question) and list them in the implementation report for design; verify it passes on the phone project
- [ ] 1.3 Add "Privacy scan" and "Approved copy passes" with the spec's patterns; verify both pass, and that a temporary `+372 5555 5555` in the footer makes "Privacy scan" fail (then remove it)

## 2. Gates

- [ ] 2.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
