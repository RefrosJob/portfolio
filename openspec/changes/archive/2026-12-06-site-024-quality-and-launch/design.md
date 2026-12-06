# Design

## How to work through this change

Implement the parts in order. Each part keeps its own context, decisions and risks below. Commit after each part (a natural point for a context relay), with that part's own verify steps from `tasks.md` passing. The repo gates run once at the end, in the last section of `tasks.md`.

## Shared: parallel runs (before Part 1)

SITE-022's PR review (F1) found that a distinct `PW_PORT` keeps parallel runs apart only across worktrees. Two runs in one worktree still share Vite's build lock (Vite 8.4 locks `build` as well as `preview`, per `config.cacheDir`), `dist/` (the second build empties it while the first run's preview serves it) and Playwright's `test-results/`. Making those paths depend on the port was rejected: `dist/` is read by the fonts build test, `launch:check` (Part 4), the résumé fact extraction (RESUME-006) and the deploy workflow. So the rule is about where runs happen, and the `AGENTS.md` line becomes:

"Parallel browser-test or Lighthouse runs need separate worktrees: never run two of `npm run build`, `npm run preview`, `test:e2e` or `test:lighthouse` at the same time in one worktree. Runs in different worktrees on one machine each need a distinct `PW_PORT`."

The README follows suit: its `npm run check` row names both type-check configs (`tsconfig.json` and `tsconfig.node.json`), as `AGENTS.md` already does, and its `npm run preview` row replaces "give parallel runs distinct ports" with "parallel runs need separate worktrees and a distinct `PW_PORT` each; see AGENTS.md". The header comments of `playwright.config.ts` and `scripts/preview-port.ts`, which say a distinct port keeps parallel runs apart, point to the same rule. `tests/unit/docs-rules.test.ts` pins the wording: AGENTS.md contains the rule's sentence about separate worktrees and names `npm run preview`, and the README's preview row says "separate worktrees", so the docs can't drift back. The pipeline's own reviewer setup lives outside this repo; the spec role passes the rule on to the secretary.

## Part 1 · No dead menu button without JavaScript (was SITE-021)

### Context

SITE-006 (PR #14) shows `button.hx-menu-btn` at ≤ 720px through the DS rule in `design-system/bundle.css` (`.hx-menu-btn { display: none … }`, then `@media (max-width: 720px) { .hx-menu-btn { display: inline-flex; } }`). The sheet `#menu-sheet` has `hidden` in the HTML, and `initMenu` (`src/scripts/menu.ts`) toggles it. Its design.md accepted a dead button without JavaScript, which conflicts with `page-shell.md`'s no-JS rule (SITE-006 r1 reconciled, F3).

### Decisions

- **CSS `scripting` media feature** (Media Queries Level 5): `@media (scripting: none) { .hx-root .hx-menu-btn { display: none; } }` in `src/styles/page.css`, after the DS layer, so it wins on source order and the `.hx-root` prefix. It needs no JavaScript, no inline script and no class toggled at load, so the JavaScript-on page renders exactly as today, with no flash. Supported in current Chromium, Firefox and Safari. An older browser ignores the rule and keeps today's behaviour (a dead button), which is acceptable.
- **Fallback, only if Playwright's `javaScriptEnabled: false` does not make Chromium match `(scripting: none)`**: render the button with `hidden` in `index.html`, add `.hx-root .hx-menu-btn[hidden] { display: none; }` to `page.css` (the DS `display: inline-flex` would otherwise beat the UA `[hidden]` rule), and have `initMenu` remove the attribute first. List this under Deviations with the test output that showed the media feature did not match. This variant can show the button a frame late. The nav keeps its layout, because the brand sits left and the button right.
- **Tests** in `tests/e2e/menu-no-js.spec.ts`: a `test.describe` with `test.use({ javaScriptEnabled: false })` for the no-JS scenarios. The phone scenarios run only in the `phone` project and the desktop one only in `desktop`, as the existing suites do with `test.skip` on the project name. "Phone with JavaScript is unchanged" repeats the computed-`display` check in a normal context. Take the scroll-position check from page-shell's in-page link check: the heading's top is at least the 64px bar height. Axe isn't rerun here: no markup changes.
- No design-system token or `hx-*` class is added; the rule uses the existing `.hx-menu-btn`.

### Risks / Trade-offs

- [Phone visitors without JavaScript get no section menu] → they scroll and use deep links. Design records this in `page-shell.md`. A menu that works without JS would need a design revision.
- [Playwright's no-JS mode and the `scripting` media feature may not agree] → covered by the fallback above. Either way the scenarios are the same.

## Part 2 · Motion and accessibility pass (was SITE-015)

### Context

Sections arrive from SITE-007 and SITE-023 (parts 1–7), each with its own tests. SITE-004 supplies the page head (meta description, icons). The DS's reveal lives entirely inside `@supports (animation-timeline: view()) { .hx-reveal { … } }` (bundle.css), so a browser without scroll-driven animations gets no reveal rule at all; the DS reduced-motion block stops animations and transitions.

### Decisions

- **Reveal checks:** the test can't make Chromium lack `animation-timeline` (overriding `CSS.supports` in JS doesn't affect CSS `@supports`). Instead it verifies the end state such a browser gets: with the reveal animation forced off, every block is visible. This catches any base rule outside the `@supports` block that hides content. A second check brings each block in turn to the top of the viewport in real Chromium and expects it at opacity 1. It doesn't check all blocks at once: the DS reveal runs on `animation-timeline: view()`, so a block below the viewport is legitimately back at its start state.
- **Touch targets:** measured with `getBoundingClientRect()` on the element and, when present, its absolutely positioned `::before`/`::after` (read through `getComputedStyle`). A fix that doesn't change the look (padding with a matching negative margin, or a pseudo-element hit area) is in scope. One that changes the layout goes to the design inbox via the implementation report, and the element goes into a named exemption list in the test, each entry with a comment citing the design question; whoever implements design's answer removes the entry. So the task can finish, and the gap stays visible in the code.
- **Known failures from the shell (SITE-005 r1 reconciled, F1):** two elements fail the 44×44 check today. The nav brand (`.hx-nav__brand`) is about 26px high, set by the mark. Give it `min-height: 44px` (or an equivalent invisible hit area) in `src/styles/page.css`; the 64px nav leaves room, so nothing moves. The footer "Back to top ↑" (`.hx-root a.s-footer__top`, `hx-label`) is 18px high. Give it an absolutely positioned `::after` hit area of at least 44×44 centred on the link, inside a `position: relative` link, without changing its line-height or the footer's height. If either fix visibly changes the layout at 390×844 or 1440×900, use the exemption route above instead.
- **Privacy patterns** live in one array in `tests/e2e/page-quality.spec.ts`, exactly as in the spec, each with a comment. Dates (4-digit years) don't match the 7-or-more-digit phone rule. The phone rule runs on text and selected attributes only, never on `viewBox`, SVG path data, `srcset` or hashed file names.
- **Fixes allowed here:** `fetchpriority="high"` on the portrait, preloading the two above-the-fold font files, `width`/`height` on images, missing `hx-reveal` classes, `aria-hidden` on decorative layers, invisible hit-area extensions. Anything visible goes to the design inbox via the implementation report.

### Risks / Trade-offs

- [Many failures at once on the first run] → the task's scope is the checks plus invisible fixes; visible problems are listed for design, not solved here.

## Part 3 · Lighthouse gate (was SITE-018)

### Context

Playwright's Chromium is already installed locally and in CI (SITE-001). The preview server's port comes from `PW_PORT` (SITE-019 (now SITE-022, part 2), default 4173). Lighthouse needs a Chrome binary and a URL.

### Decisions

- **Runner** `scripts/lighthouse.ts`: runs `npm run build`, then starts its own `vite preview` on `previewPort()` with `strictPort` (never reusing a server, as SITE-001 and SITE-019 (now SITE-022, part 2) don't: on a shared machine another worktree's preview could answer), fails with the port in the message if it is busy, stops the server when done, launches Playwright's Chromium through `chrome-launcher` (`chromePath` = `chromium.executablePath()`), runs Lighthouse 3 times with the mobile form factor and the four categories, then calls the pure module. Alternative (`@lhci/cli` with a server) rejected: no server needed for a gate.
- **Pure module** `scripts/lighthouse-score.ts`: `medianScores(runs)` and `checkThresholds(medians, thresholds)` with the thresholds as one exported constant. Unit-tested in `tests/unit/lighthouse-score.test.ts`.
- **CI:** one step after `npm run test:e2e`, only for `pull_request` (pushes to `main` already passed it on their PR).
- **AGENTS.md:** the repo copy gets the line in this task; the spec role mirrors it in the vault's canonical `Architecture/AGENTS.md`.

### Risks / Trade-offs

- [Performance varies on CI runners] → median of 3 runs; if the CI score flaps around 90 while local runs pass, the reconciler routes it to spec to adjust the run setup (throttling method, runs), never the threshold.

## Part 4 · Launch (was SITE-017)

### Context

SITE-015 (part 2 of this change) and SITE-018 (part 3 of this change) make the page checks and Lighthouse permanent gates; SITE-016 (now SITE-022, part 3) adds the deploy gated by `SITE_LIVE`. GitHub Pages uses `build_type: workflow`; the live old site is the 2024-03-21 deployment from the `gh-pages` branch, which still exists. The `github-pages` environment allows deployments from `main` and `gh-pages`. The old site's workflow files on `legacy` have no `.yml` extension, and its last deploy isn't a re-runnable Actions run, so neither can restore it.

How `main` gets the new history is still open with the user (spec review F2 of SPEC-SITE-1, inbox 2026-12-06 00:51): a branch switch with `main` as the integration branch (this batch's reading, from the user's spec-pane answer), or `dev` as the base with one release PR `dev → main` merged by the secretary once SITE and RESUME are done. The checklist's first step covers both. Who flips `SITE_LIVE` doesn't change: it's a repository setting, so it's the user's. If the user wants the release fully automatic, they can set `SITE_LIVE=true` ahead of the release merge, and the merge then deploys by itself.

### Decisions

- **`scripts/launch-check.ts`** runs `npm run build`, `npm run test:e2e`, `npm run test:lighthouse` and the private-assets guard in sequence, then calls `findMissingFiles(distDir)` from `scripts/launch-files.ts`. That module parses `dist/index.html` and reads exactly: `href` of `<a>` and `<link>`; `src` of `img`, `script` and `source`; each URL in `srcset`; and `content` only of `meta[property="og:image"]` and `meta[name="twitter:image"]`. A URL is local when it has no scheme, or when it starts with `https://refrosjob.github.io/portfolio/` (that prefix is stripped); `mailto:`, `tel:`, `#…` and other hosts are skipped. It strips the `/portfolio/` base, query strings and fragments, and returns the files not present in `dist/`.
- **Unit test** `tests/unit/launch-check.test.ts` runs `findMissingFiles` on fixtures in `tests/unit/fixtures/launch-dist/` (a complete one and one missing `resume.pdf`).
- **Live project:** `playwright.config.ts` adds a `live` project (`baseURL` `https://refrosjob.github.io/portfolio/`, `testDir: tests/live`) only when `process.env.PW_LIVE === '1'`, and then sets no `webServer`. `test:live` is `PW_LIVE=1 playwright test --project live`. `test:e2e` stays as SITE-001 made it.
- **Rollback** through the Pages source, the only path that restores the old site in this repo. The `gh api` form is given for a quick rollback from the terminal.
- **Not automated:** the variable, the deploy, the Pages source and the Post Inspector. They need the user's account and touch the live URL.

### Risks / Trade-offs

- [The live check runs against a CDN that caches for a few minutes] → the checklist says to wait for the deploy run to finish and retry `test:live` once after 5 minutes.
- [Switching Pages back to the branch source rebuilds `gh-pages` with Jekyll] → the old site was served that way in 2024; the checklist says to wait for the Pages build and check the URL.
