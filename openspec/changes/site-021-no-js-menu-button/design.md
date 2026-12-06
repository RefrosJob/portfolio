# Design

## Context

SITE-006 (PR #14) shows `button.hx-menu-btn` at ≤ 720px through the DS rule in `design-system/bundle.css` (`.hx-menu-btn { display: none … }`, then `@media (max-width: 720px) { .hx-menu-btn { display: inline-flex; } }`). The sheet `#menu-sheet` has `hidden` in the HTML, and `initMenu` (`src/scripts/menu.ts`) toggles it. Its design.md accepted a dead button without JavaScript, which conflicts with `page-shell.md`'s no-JS rule (SITE-006 r1 reconciled, F3).

## Decisions

- **CSS `scripting` media feature** (Media Queries Level 5): `@media (scripting: none) { .hx-root .hx-menu-btn { display: none; } }` in `src/styles/page.css`, after the DS layer, so it wins on source order and the `.hx-root` prefix. It needs no JavaScript, no inline script and no class toggled at load, so the JavaScript-on page renders exactly as today, with no flash. Supported in current Chromium, Firefox and Safari. An older browser ignores the rule and keeps today's behaviour (a dead button), which is acceptable.
- **Fallback, only if Playwright's `javaScriptEnabled: false` does not make Chromium match `(scripting: none)`**: render the button with `hidden` in `index.html`, add `.hx-root .hx-menu-btn[hidden] { display: none; }` to `page.css` (the DS `display: inline-flex` would otherwise beat the UA `[hidden]` rule), and have `initMenu` remove the attribute first. List this under Deviations with the test output that showed the media feature did not match. This variant can show the button a frame late. The nav keeps its layout, because the brand sits left and the button right.
- **Tests** in `tests/e2e/menu-no-js.spec.ts`: a `test.describe` with `test.use({ javaScriptEnabled: false })` for the no-JS scenarios. The phone scenarios run only in the `phone` project and the desktop one only in `desktop`, as the existing suites do with `test.skip` on the project name. "Phone with JavaScript is unchanged" repeats the computed-`display` check in a normal context. Take the scroll-position check from page-shell's in-page link check: the heading's top is at least the 64px bar height. Axe isn't rerun here: no markup changes.
- No design-system token or `hx-*` class is added; the rule uses the existing `.hx-menu-btn`.

## Risks / Trade-offs

- [Phone visitors without JavaScript get no section menu] → they scroll and use deep links. Design records this in `page-shell.md`. A menu that works without JS would need a design revision.
- [Playwright's no-JS mode and the `scripting` media feature may not agree] → covered by the fallback above. Either way the scenarios are the same.
