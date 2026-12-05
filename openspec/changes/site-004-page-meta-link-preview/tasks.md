# Tasks

## 1. Meta

- [ ] 1.1 Copy `Features/SITE/assets/og-image.png` from the vault to `public/og-image.png`; verify with `cmp` that they are identical (note the result in the implementation report)
- [ ] 1.2 Add the description, canonical, Open Graph, Twitter and inline favicon tags to `index.html` as in the spec; verify `npm run build` keeps them in `dist/index.html` and that `dist/og-image.png` exists

## 2. Tests

- [ ] 2.1 Write `tests/e2e/page-metadata.spec.ts` for "Description and canonical present", "Open Graph tags present" (each tag exactly once, exact content, absolute URLs), "Twitter tags mirror Open Graph", "Image reachable with the right size" (status, content type, IHDR 1200 × 630) and "No favicon fetched" (no icon request, no console error); verify it passes on both projects

## 3. Gates

- [ ] 3.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
