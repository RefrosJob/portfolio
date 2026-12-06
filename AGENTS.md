# Portfolio — agent context

Canonical source: `/mnt/f/Dev/ProjectSpec/Portfolio and Claude Resume artifact/Architecture/AGENTS.md`.
The repo's `AGENTS.md` is a copy; keep it in sync when this file changes.

## What this is

Robert Efros's public portfolio: one static page at
`https://refrosjob.github.io/portfolio/`, built from this repo and served by
GitHub Pages from `main` of `RefrosJob/portfolio` (the URL LinkedIn links to).
Spec vault: `/mnt/f/Dev/ProjectSpec/Portfolio and Claude Resume artifact/`
(hub `Spec.md`; epics `Epics/`, feature docs `Features/`, architecture
`Architecture/`). Work is delivered through OpenSpec changes in
`openspec/changes/`, one per task.

## Hard constraints

- **Design-as-spec.** Anything visible comes from the approved design artifact
  (epic `design`, `design_approved_rev`) and the design system "Efros Portfolio
  v1 (Hex)". Copy text from the design frames; don't paraphrase. Nothing
  visible is invented: a missing element goes to the design role.
- **Tokens and `hx-*` classes only** (vendored in `design-system/`, compiled
  into `src/styles/generated/`, never edited by hand). Page-level rules live in
  `src/styles/page.css` and use tokens.
- **Vite + vanilla TypeScript, no UI framework, no animation library, no
  WebGL.** JavaScript only for the phone menu and the landing's pointer
  position. Motion is CSS; `prefers-reduced-motion` gives a static page.
- **No third-party requests**: fonts self-hosted (Fontsource, woff2, Latin +
  Latin Extended); no analytics, CDN, cookies or embeds.
- **Public page, private data stays out**: no phone, birth date, gender,
  HouseholdManager code or repo links, pipeline configs, prompts, paths or
  plan-usage figures. Only the redacted PipeBoard screenshot.
- **Sections in the main document**: native `<a href="#id">` anchors; no
  shadow DOM or iframes around sections.
- **Accessibility**: keyboard use with the DS focus ring, WCAG AA contrast,
  touch targets ≥ 44px; axe (serious/critical) runs in every browser test.
- **Performance bar** (Lighthouse mobile): Performance ≥ 90, Accessibility
  ≥ 95, Best Practices ≥ 95, SEO ≥ 90.

## Branches and deploy

- Work lands on `main` through pull requests (the integration branch since
  2026-12-06; the old Preact site is kept in `legacy`). Pages deploys from
  `main` only once the repo variable `SITE_LIVE` is `true` (set by the SITE
  launch task); until then the old site stays live. Agents never push to
  `main` or `dev`.
- CI (`.github/workflows/ci.yml`) runs the gates on pull requests and on
  pushes to `main`; docs-only changes (`openspec/**`, `**/*.md`, `.claude/**`, `.agents/**`) skip it.

## Toolchain and gates

- Node 24 via nvm (`source ~/.nvm/nvm.sh && nvm use`; it isn't on the default
  PATH), npm with a committed lockfile, exact-pinned dev dependencies.
- Gates, all must pass before a task is reported done:
  `npm run check` (Biome + `tsc` on `tsconfig.json` and `tsconfig.node.json`) ·
  `npm test` (Vitest) ·
  `npm run build` · `npm run test:e2e` (Playwright, desktop 1440×900 and phone
  390×844, against the production build at `http://localhost:4173/portfolio/`) ·
  `npm run test:lighthouse` (mobile Lighthouse, median of 3 runs, against the
  performance bar above; CI runs it on pull requests).
- WSL2 mirrored networking: use `localhost`, never `127.0.0.1`, for readiness
  checks.
- Parallel browser-test or Lighthouse runs need separate worktrees: never run
  two of `npm run build`, `npm run preview`, `test:e2e` or `test:lighthouse` at
  the same time in one worktree. Runs in different worktrees on one machine
  each need a distinct `PW_PORT`.
- Résumé PDF: after changing a résumé fact on the site (a `data-cv` element) or
  the print page (`resume/`), run `npm run resume:pdf` and commit
  `public/resume.pdf`; the e2e test `resume-current` fails while it is stale.
- Apply résumé: `npm run resume:apply` reads the phone from the git-ignored
  `resume.private.json` (or the path in `RESUME_PRIVATE`) and writes
  `out/apply/Robert-Efros-Resume.pdf` (git-ignored). Never commit that PDF or
  copy it into `public/`; the privacy guard in `npm test` fails on it.

## Layout

- `index.html`: the whole page markup (static).
- `src/main.ts`: entry; imports styles, starts the menu, the landing field,
  the Contact Copy field and the email fallback dialog.
- `src/scripts/`: the small TS modules (`menu`, `field`, `copy`,
  `email-dialog`).
- `src/styles/`: `index.css` (imports), `fonts.css`, `page.css`,
  `generated/` (tokens.css, hx.css; git-ignored).
- `resume/`: the print résumé page (`index.html`, `main.ts`, `resume.css`);
  its facts come from the site's `data-cv` elements.
- `design-system/`: vendored DS v1 (`tokens.json`, `bundle.css`, `SOURCE.md`).
- `scripts/`: build-time Node scripts, type-checked with Node types:
  `design-system/` (generation), `sync-design-system.ts`, `preview-port.ts`,
  `lighthouse*.ts`, `launch-*.ts`, `resume/` (`npm run resume:pdf`,
  `resume:apply`), `privacy/` (the phone guard that `npm test` runs).
- `public/`: files served unhashed (`og-image.png`, `favicon.svg`,
  `apple-touch-icon.png`, `resume.pdf`).
- `docs/launch.md`: launch checklist and rollback.
- `tests/unit/` (Vitest), `tests/e2e/` (Playwright; `support/` holds the axe
  helper and console-error fixture); `tests/live/` (only under `PW_LIVE=1`).

## Conventions

- Commits: one-line imperative title, blank line, 1–6 bullets, then
  `Task: <ID> — <Title>`.
- Stay inside the change's scope; report adjacent problems instead of fixing
  them. Don't tick a task in `tasks.md` until its tests pass.
