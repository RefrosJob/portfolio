# Tasks

## 1. Vendored sources

- [x] 1.1 Write `scripts/sync-design-system.ts` (copies `tokens.json` and `components/bundle.css` from a given vault DS project folder into `design-system/`, writes `design-system/SOURCE.md` with path, DS version and date); run it on `/mnt/f/Dev/ProjectSpec/Portfolio and Claude Resume artifact/Design/system/project` and verify both copies are byte-identical to the vault files (`cmp`)
- [x] 1.2 Add the `ds:sync` npm script and exclude `design-system/` from Biome formatting (vendored, kept verbatim); verify `npm run check` passes

## 2. Token compiler

- [x] 2.1 Copy the design's `:root` block into `tests/unit/fixtures/design-root.css` with a source comment; implement `compileTokens()` in `scripts/design-system/compile-tokens.ts`
- [x] 2.2 Unit tests in `tests/unit/design-system.test.ts` for "Compiled values match the approved design" (every fixture property present with an identical value), "Legacy and print values excluded" and "unknown token shape throws"; verify they pass

## 3. Component layer and generation

- [x] 3.1 Implement `extractHxLayer()` in `scripts/design-system/extract-hx-layer.ts`; unit tests for "Extracted layer is v1 only" and the three throw cases (no banner, `.lg-` left, no `.hx-root`); verify they pass
- [x] 3.2 Implement `scripts/design-system/generate.ts` and the `ds`, `predev`, `prebuild` scripts; verify `npm run build` creates both generated files and one hashed CSS file in `dist/assets/`
- [x] 3.3 Add `src/styles/index.css`, import it from `src/main.ts`, set `data-theme="dark"` on `<html>` and `class="hx-root"` on `<body>`; verify the built CSS contains `.hx-nav` and no `.lg-`

## 4. Browser checks

- [x] 4.1 Write `tests/e2e/design-tokens.spec.ts` for "Page root uses the dark ground" and "Built CSS makes no remote request" (route listener: every request's origin is the preview server's), on both projects; verify it passes
- [x] 4.2 Verify "Build regenerates": change one value in a scratch copy of `design-system/tokens.json`, run `npm run build`, see it in `dist/assets/*.css`, then restore the file (manual check, noted in the implementation report)

## 5. Gates

- [x] 5.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
