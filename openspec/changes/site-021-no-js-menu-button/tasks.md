# Tasks

## 1. Button

- [ ] 1.1 Add the `@media (scripting: none)` rule to `src/styles/page.css` (design.md); verify `npm run check` passes

## 2. Tests

- [ ] 2.1 Write `tests/e2e/menu-no-js.spec.ts` for "Phone without JavaScript", "Phone with JavaScript is unchanged", "Deep link without JavaScript" and "Desktop without JavaScript"; verify it passes on both projects. If "Phone without JavaScript" fails because the media feature does not match under Playwright, switch to the design's fallback, record it under Deviations with the failing output, and verify again
- [ ] 2.2 Verify SITE-006's menu tests still pass unchanged

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
