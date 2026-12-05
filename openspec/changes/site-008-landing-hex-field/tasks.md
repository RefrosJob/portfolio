# Tasks

## 1. Field

- [ ] 1.1 Add the field markup and section defaults; implement `initField()` in `src/scripts/field.ts` and call it from `src/main.ts`; verify in `npm run dev` that the glow follows the mouse
- [ ] 1.2 Write `tests/unit/field.test.ts` (jsdom): writes once per frame, leave resets and adds drift, no listeners without a fine pointer or with reduced motion, media change re-applies, cleanup removes listeners; verify it passes

## 2. Browser tests

- [ ] 2.1 Write `tests/e2e/hex-field.spec.ts` for "Field is decorative", "Glow follows the pointer", "Pointer leaves", "Touch device drifts", "Reduced motion is static" and "Contrast with the glow under the lede"; verify it passes

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
