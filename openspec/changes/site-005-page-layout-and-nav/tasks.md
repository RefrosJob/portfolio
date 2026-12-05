# Tasks

## 1. Skeleton

- [ ] 1.1 Write the body markup in `index.html` (nav, landing with `h1`, six sections with headers and the design's ids, footer in Contact) with the exact copy from the spec table; verify `npm run build` succeeds and the built HTML contains each id once
- [ ] 1.2 Add `src/styles/page.css` (smooth scroll under no-preference, landing scroll margin and name style, footer class) and import it after the `hx-*` layer; verify `npm run check` passes and no colour, size or duration is a literal that isn't a token or the design's value

## 2. Shell tests

- [ ] 2.1 Write `tests/e2e/page-shell.spec.ts` for "Sections in order with exact headings", "Sections are in the main document", "Nav stays on top while scrolling", "Desktop links", "Links hidden on phones", "Footer content", "Tab order and focus ring", "No horizontal scroll" and "Accessibility scan of the shell"; verify it passes on both projects
- [ ] 2.2 Write `tests/e2e/in-page-links.spec.ts` for "Each nav link reaches its section", "Brand and Back to top return to the top", "Deep link opens at its section", "Links work without JavaScript" and "Smooth scrolling follows the motion preference"; verify it passes

## 3. Visual check

- [ ] 3.1 Compare the nav, section headers and footer at 1440 and 390px with the design's *Desktop · full page* and *Phone · full page* frames (screenshots in the implementation report); verify layout, copy, colours and type match

## 4. Gates

- [ ] 4.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
