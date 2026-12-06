# SITE-024 — Page quality pass, Lighthouse gate and launch

## Why

The finishing pass over the whole page and the launch, in one task: no dead menu button without JavaScript, the page-wide motion, accessibility, touch-target and privacy checks with their invisible fixes, the Lighthouse gate, and the launch checks, live tests and launch checklist with rollback.

This change consolidates SITE-021, SITE-015, SITE-018, SITE-017 (PC-004, user request 2026-12-06). Their full content is carried over unchanged, one part each, in the order they are implemented. A reference to an old ID says where that work lives now.

| Part | Was | Title |
|---|---|---|
| 1 | SITE-021 (`site-021-no-js-menu-button`) | No dead menu button without JavaScript |
| 2 | SITE-015 (`site-015-motion-accessibility-pass`) | Motion and accessibility pass |
| 3 | SITE-018 (`site-018-lighthouse-gate`) | Lighthouse gate |
| 4 | SITE-017 (`site-017-launch`) | Launch |

### Part 1 · No dead menu button without JavaScript (was SITE-021)

SITE-006 shows the phone menu button through the DS rule `@media (max-width: 720px) { .hx-menu-btn { display: inline-flex; } }`. Its sheet opens only through `initMenu`. With JavaScript off, phone visitors therefore see a button that does nothing. SITE-006's design accepted that (design.md, "No-JS fallback"). `Features/SITE/page-shell.md` asks the opposite: the shell's links must work with JavaScript off (SITE-006 r1 reconciled, F3). The links in the sheet cannot work while the sheet cannot open, but a control that visibly does nothing is worse than no control. Without JavaScript, phone visitors scroll and use deep links, which already work.

### Part 2 · Motion and accessibility pass (was SITE-015)

With every section built, the whole page must meet the motion budget (R10) and the accessibility bar (R11), and must publish nothing private (Acceptance 8), before it may go live. Each section task tests itself; this task checks the page as a whole and makes those checks permanent. The Lighthouse gate (Q-028) is its own task, SITE-018 (part 3 of this change).

### Part 3 · Lighthouse gate (was SITE-018)

The user set the bar for the finished page: mobile Lighthouse at least Performance 90, Accessibility 95, Best Practices 95 and SEO 90 (Q-028, Acceptance 9). This task makes that a gate that runs locally and on every pull request, so later work can't quietly lower the scores.

### Part 4 · Launch (was SITE-017)

The new site replaces the old one at `refrosjob.github.io/portfolio/`, the URL on LinkedIn, only when every section is done and the page passes its checks (user decision 2026-12-06). Launching means switching on the gated deploy and checking the live result, including the LinkedIn preview (Acceptance 10, 11), with a rollback that works for this repo.

## What Changes

### Shared: parallel runs (before Part 1)

- The `AGENTS.md` parallel-run rule becomes: "Parallel browser-test or Lighthouse runs need separate worktrees: never run two of `npm run build`, `npm run preview`, `test:e2e` or `test:lighthouse` at the same time in one worktree. Runs in different worktrees on one machine each need a distinct `PW_PORT`." The README rows and two code comments follow it, and a unit test pins the wording.
- Out of scope: per-port build output (`dist/` has four readers; design.md).

### Part 1 · No dead menu button without JavaScript (was SITE-021)

- When scripting is off, the menu button is not shown. This uses CSS only: `@media (scripting: none) { .hx-root .hx-menu-btn { display: none; } }` in `src/styles/page.css`. With scripting on, nothing changes, and nothing flashes while the module loads.
- A browser test proves both states on the phone viewport.

Out of scope:
- A menu that opens without JavaScript (CSS-only or `<details>` disclosure). That changes the control's design and would be a design question. Design records the no-JS phone behaviour in `page-shell.md` (design inbox).
- Desktop: the nav links are plain anchors and already work without JavaScript.
- Any change to `initMenu` or the sheet (SITE-006).

### Part 2 · Motion and accessibility pass (was SITE-015)

- **Scroll reveals:** every section block except the landing (`hx-stagger`) carries `.hx-reveal` as the frames do; nothing outside the DS's `@supports` block hides content.
- **Whole-page checks**, added as browser tests:
  - reveals end visible
  - reduced motion leaves no running animation anywhere
  - full-page axe at both viewports
  - keyboard reach of every link and button
  - touch targets of at least 44px on phones
  - no horizontal scroll at six widths
  - every image has alt text, or is marked decorative
- **Privacy content check:** the rendered page contains no phone number, birth date, gender field, HouseholdManager repo link, plan-usage figure, bracketed placeholder or local path.
- **Fixes** that the checks show, within the existing design: image sizes, `fetchpriority`, font preloads, a missing `hx-reveal`, invisible hit-area extensions. Anything that needs a visible change goes to the design role instead.

Out of scope:
- The Lighthouse runner and gate: SITE-018 (part 3 of this change).
- Deploying: SITE-016 (now SITE-022, part 3) and SITE-017 (part 4 of this change).
- New visuals or copy: design first.

### Part 3 · Lighthouse gate (was SITE-018)

- `npm run test:lighthouse`: runs mobile Lighthouse three times on the production build served by `vite preview`, takes the median per category, prints a table, and fails below the thresholds.
- The median and threshold logic in a pure module with a unit test, including the failing path.
- A CI step that runs it on pull requests, after the browser tests.
- The gate list in `AGENTS.md` names `npm run test:lighthouse`.
- Fixes that the gate shows, within the existing design, as in SITE-015 (part 2 of this change). Anything visible goes to design.

Out of scope:
- Changing the thresholds: they are the user's (Q-028).
- Lighthouse CI server or history.

### Part 4 · Launch (was SITE-017)

- A launch-readiness check (`npm run launch:check`) on the current build:
  - the browser suite and the Lighthouse gate pass
  - `dist/` has `index.html`, `og-image.png`, `favicon.svg` and `apple-touch-icon.png`
  - every local link and asset in `dist/index.html` exists, so no résumé link points to a missing file
  - the private-assets guard runs on `dist/`
- A live smoke test (`npm run test:live`) against `https://refrosjob.github.io/portfolio/`, run by hand after the deploy. It checks the page loads and shows the new `h1`, then repeats the meta-tag, icon and anchor checks and the no-third-party-requests check on the live URL.
- `docs/launch.md`: the launch checklist the user follows:
  1. confirm the integration state (see design.md)
  2. run `npm run launch:check`
  3. set `SITE_LIVE=true`
  4. run the deploy
  5. run `npm run test:live`
  6. refresh LinkedIn's Post Inspector for the URL
  7. rollback: set `SITE_LIVE=false` and switch Pages back to the `gh-pages` branch, which still holds the old site; never delete that branch

Out of scope:
- Setting the variable, deploying or changing Pages settings: the user does it (repository settings and the live URL are the user's, Full-Auto or not).
- Résumé buttons: epic RESUME (R7).

## Capabilities

### New Capabilities
- `page-quality`: page-wide motion, accessibility and privacy guarantees, enforced as tests. (part 2)
- `lighthouse-gate`: the Lighthouse score bar as an enforced gate. (part 3)
- `site-launch`: readiness checks before go-live, the live verification after it, and the launch and rollback procedure. (part 4)

### Modified Capabilities
- `phone-menu`: adds a requirement for the no-JavaScript state. (part 1)

## Impact

### Shared: parallel runs (before Part 1)

- `AGENTS.md` (parallel-run line), `README.md` (`npm run check` and `npm run preview` rows), header comments of `playwright.config.ts` and `scripts/preview-port.ts`; new `tests/unit/docs-rules.test.ts`. From SITE-022's PR review, F1.

### Part 1 · No dead menu button without JavaScript (was SITE-021)

- `src/styles/page.css` (one rule).
- Tests: `tests/e2e/menu-no-js.spec.ts`.

### Part 2 · Motion and accessibility pass (was SITE-015)

- Tests: `tests/e2e/page-quality.spec.ts`. Possible small markup and CSS fixes in `index.html` and `page.css`.

### Part 3 · Lighthouse gate (was SITE-018)

- New `scripts/lighthouse.ts`, `scripts/lighthouse-score.ts`, `tests/unit/lighthouse-score.test.ts`; `package.json` script `test:lighthouse`; a CI step in `ci.yml`; one line in `AGENTS.md`.
- New dev dependencies: `lighthouse`, `chrome-launcher` (exact-pinned; Chromium from Playwright).

### Part 4 · Launch (was SITE-017)

- New `scripts/launch-check.ts` (with a pure `findMissingFiles` module), `docs/launch.md`, `tests/live/live.spec.ts`, `tests/unit/launch-check.test.ts` with a fixture `dist`; a `live` project in `playwright.config.ts`, present only when `PW_LIVE=1`; scripts `launch:check`, `test:live`.

## Pipeline

- Task ID: SITE-024
- Epic: [[Epics/SITE]]
- Design:
  - Part 1: SITE rev 7, *Phone menu* (`MobileMenu.dc.html`); no visible change with JavaScript on
  - Part 2: SITE rev 7, all frames (motion and accessibility rules in *page-shell*)
  - Part 3: Not applicable — no visible UI (a quality gate; fixes stay within the approved rev 7 design)
  - Part 4: Not applicable — no visible UI (launch procedure and checks)
- Design docs:
  - Part 1: [[Features/SITE/page-shell]] (In-page links), Reviews/SITE-006/r1-reconciled.md (F3)
  - Part 2: [[Features/SITE/page-shell]] (Motion, Accessibility, Privacy), [[Epics/SITE]] (R10, R11; Acceptance 4, 6, 7, 8), Q-012
  - Part 3: [[Epics/SITE]] (Acceptance 9), Q-028
  - Part 4: [[Epics/SITE]] (R12, R14; Acceptance 10, 11, 12), [[Architecture/README]] (branch switch)
- Depends on: SITE-004, SITE-006, SITE-022, SITE-023
- Size: L (one implementer run with a context relay between parts)
- Split: Needs every section (SITE-023) for its page-wide checks and SITE-022's preview-port helper and deploy workflow, so it comes last in SITE.
- Test suites:
  - Shared (before Part 1): Vitest `tests/unit/docs-rules.test.ts`
  - Part 1: Playwright `tests/e2e/menu-no-js.spec.ts` (phone project, plus one desktop check)
  - Part 2: Playwright `tests/e2e/page-quality.spec.ts` (desktop and phone)
  - Part 3: Vitest `tests/unit/lighthouse-score.test.ts`; `npm run test:lighthouse`
  - Part 4: Vitest `tests/unit/launch-check.test.ts`; `npm run launch:check`; Playwright `tests/live/live.spec.ts` (manual, after deploy)
