# Tasks

## 1. Meta and icons

- [ ] 1.1 Copy `og-image.png`, `favicon.svg` and `apple-touch-icon.png` from the vault's `Features/SITE/assets/` to `public/`; verify each with `cmp` (note the results in the implementation report)
- [ ] 1.2 Add the description, canonical, icon, Open Graph and Twitter tags to `index.html` as in the spec; verify `npm run build` keeps them in `dist/index.html` (icon hrefs prefixed with `/portfolio/`) and that the three files exist in `dist/`

## 2. Tests

- [ ] 2.1 Write `tests/e2e/page-metadata.spec.ts` for "Description and canonical present", "Open Graph tags present" (each tag exactly once, exact content, absolute URLs), "Twitter tags mirror Open Graph", "Image reachable with the right size" (status, content type, IHDR 1200 × 630) and "Icons linked and served" (status, content types, IHDR 180 × 180, no `favicon.ico` request, no console error); verify it passes on both projects

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
