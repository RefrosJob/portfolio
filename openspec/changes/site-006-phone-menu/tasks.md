# Tasks

## 1. Markup

- [ ] 1.1 Add the menu button (both SVG icons from the Nav frame) and the hidden sheet (six links, Email me with the design's `mailto:` address) inside `nav.hx-nav`, and `tabindex="-1"` on the six sections; verify at 390px the button shows and at 1440px it doesn't (quick manual check before tests)

## 2. Behaviour

- [ ] 2.1 Implement `initMenu()` in `src/scripts/menu.ts` (toggle, link close + focus target, Escape, media query change, cleanup) and call it from `src/main.ts`
- [ ] 2.2 Write `tests/unit/menu.test.ts` (jsdom) for toggle state and labels, link closes and focuses its section, Escape closes and focuses the button, media change closes, cleanup; verify it passes

## 3. Browser tests

- [ ] 3.1 Write `tests/e2e/phone-menu.spec.ts` for "Button shown on phones only", "Sheet links and button", "Open and close with the button", "Closed sheet is not reachable", "Menu link to Gamedev", "Escape closes and returns focus", "Resize to desktop closes", "Tab into the sheet" and "Accessibility scan with the menu open"; verify it passes
- [ ] 3.2 Compare the open menu at 390px with the *Phone · menu open* frame (screenshot in the implementation report); verify rows, bullets, button and colours match

## 4. Gates

- [ ] 4.1 Run `npm run check`, `npm test`, `npm run build` and `npm run test:e2e`; all pass
