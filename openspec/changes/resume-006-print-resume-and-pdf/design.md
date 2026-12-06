# Design

## How to work through this change

Implement the parts in order. Each part keeps its own context, decisions and risks below. Commit after each part (a natural point for a context relay), with that part's own verify steps from `tasks.md` passing. The repo gates run once at the end, in the last section of `tasks.md`.

## Part 1 · Print-theme tokens (was RESUME-005)

### Context

SITE-002's `compileTokens(tokens)` walks `color.tokens` (values are plain strings or `{ dark, print }`) and the other token groups, and emits the dark values; a golden test pins its 62 properties. The RESUME design's `resume.css` `:root` (50 properties) was compiled from DS `1796503143-67cf`; the vendored DS has since gained 11 theme-independent `gd-*` colours and `type.families.pixel`.

### Decisions

- **Same compiler, theme argument:** for `'print'`, a `{ dark, print }` value takes `print`; plain strings are emitted as for the site. So both outputs share property names, and a page can't miss a token by theme.
- **Golden fixture:** `resume.css`'s 50 properties plus the 12 newer theme-independent ones (values copied from `tokens.json`), with a comment saying which is which.
- **Output:** the generator writes `tokens-print.css` next to the site's generated files; the same `prebuild` step runs it.

### Risks / Trade-offs

- [The DS changes again] → the golden test fails, as SITE-002's does; regenerate the fixture from the DS at sync.

## Part 2 · Résumé print page from the site's content (was RESUME-001)

### Context

RESUME rev 3's *Main* frame is static markup using DS `hx-cv-*` classes under `data-theme="print"`; `resume.css` holds the compiled print tokens (now from RESUME-005 (part 1 of this change)) and the page rules `.s-sheet` (794 × 1123, padding 50/60/44px) and `.s-ph`. The site (SITE-005, SITE-007 and SITE-023) is static `index.html` with no content layer; SITE-002 extracts the `hx-*` layer (which already includes the `hx-cv-*` block). Fonts are self-hosted by SITE-003 (`src/styles/fonts.css`).

Compared with SITE rev 7, much of the résumé is on the site word for word: the contacts, the role line (Landing), "Based in Tallinn; open to hybrid or remote." (Contact), the profile's second sentence (Landing lede), Yester's first five bullets and Coolbet's second and third (Experience), the job and education facts, the languages (the Landing fact tile) and the reference. Résumé-only text, in the résumé's own print wording (Q-036): "Open to full-time roles and contracts.", the profile's first sentence, Yester's sixth bullet (the site words it "…, and restored and extended the unit test suite"), Coolbet's first and fourth bullets, the Projects one-liners and the skills grouping.

### Decisions

- **The built site is the content source** for shared facts, through `data-cv` attributes. Alternative: a TS content module rendered into both pages. Rejected: it would restructure every SITE section task (several are Ready or in flight) for the same result. The attributes add no visible change, and the site's copy fixtures keep guarding its text.
- **Key table** (each key is on exactly one site element; link keys take the `href`; list keys take the `li` texts joined with ` · `):

  | Key | Site element | Kind |
  |---|---|---|
  | `email` | Contact address link (`mailto:`) | link |
  | `linkedin`, `github` | Contact profile links | link |
  | `site` | `link[rel=canonical]` (SITE-004) | link |
  | `role.1`, `role.2` | Landing role line, its two lines ("Full-stack engineer, frontend-leaning" / "specialising in React, TypeScript and Node") | text |
  | `based` | Contact, the sentence "Based in Tallinn; open to hybrid or remote." | text |
  | `profile.lede` | Landing lede, the sentence "I turn detailed designs …" | text |
  | `job.yester.title`, `.company`, `.dates`, `.place` | Experience, Yester entry | text |
  | `job.yester.tags`, `job.coolbet.tags` | Experience, each entry's `hx-tags` list | list |
  | `job.yester.bullet.1` … `.5` | Experience, Yester bullets 1–5 | text |
  | `job.coolbet.title`, `.company`, `.dates`, `.place` | Experience, Coolbet entry | text |
  | `job.coolbet.bullet.us`, `job.coolbet.bullet.apps` | Experience, "Took US-market betting features …", "Worked on customer-facing sports-betting apps." | text |
  | `edu.tartu.name`, `.detail`, `.school`, `.years` | Experience, education (Tartu) | text |
  | `edu.tthk.name`, `.school`, `.years` | Experience, education (TTHK) | text |
  | `edu.tthk.detail` | Experience, the `vocational` in the org line "Tallinna Tööstushariduskeskus · vocational" (not the `h3`'s parenthetical) | text |
  | `languages` | Landing fact tile label "Russian C2 · English C1 · Estonian B2" | text |
  | `reference.quote` | About, the quote's first sentence | text |
  | `reference.name`, `reference.role` | About, `cite` ("Martin Bullman") and the role after it ("CTO, Yester"); the template joins them with `, ` | text |

  If a site element holds more than the fact (a sentence inside a paragraph, a date range plus a place, the `·` separators around the role), the implementer wraps the fact in a `span` with the key, with no visible change. A link's display text on the résumé is derived from its `href` (scheme, `www.` and trailing `/` dropped), as the frame shows.
- **Rendering:** `vite.resume.config.ts` (root `resume/`, `base: './'`, `build.outDir` resolved from the repo root to `build/resume/`, since Vite resolves it against `root`) with a plugin whose `transformIndexHtml` calls `fillSlots(template, extractFacts(dist/index.html))`. `npm run build` runs the site build, then the print page build. `extractFacts` uses jsdom (already a dev dependency) and normalises whitespace.
- **Served over http:** Vite's output tags its stylesheet and module `crossorigin`, which Chromium blocks over `file://`. The print page is therefore always opened from `vite preview -c vite.resume.config.ts` on its own port from `resumePort()` (below; 4180 by default, `strictPort`, never reused). Playwright gets a second `webServer` for it, listed after the site's (whose `npm run build` builds both, so `build/resume/` exists when the resume preview starts), and `tests/e2e/resume-page.spec.ts` opens `http://localhost:<resumePort()>/`. RESUME-002 (part 3 of this change)'s print script starts its own preview the same way.
- **Résumé preview port** (SPEC-SITE-8 review F2): SITE-022's `scripts/preview-port.ts` gets `resumePort(env = process.env)`. It returns `RESUME_PORT` when that is set, validated like `PW_PORT` (an integer 1024–65535; otherwise it throws naming `RESUME_PORT` and the value). Otherwise it returns the resolved `previewPort(env)` + 7, so the default stays 4180 and each `PW_PORT` gets its own résumé port. `vite.resume.config.ts`, the second Playwright `webServer`, `resume-page.spec.ts` and `scripts/resume/pdf.ts` all read it, never a literal port. Parallel runs in separate worktrees with distinct `PW_PORT` values (the rule in SITE-024's AGENTS.md line; two runs in one worktree must not overlap at all) then never share a résumé port either. If `previewPort + 7` exceeds 65535, it throws naming both variables.
- **Styles:** `resume/main.ts` imports `src/styles/fonts.css`, `src/styles/generated/tokens-print.css` (RESUME-005 (part 1 of this change)), the generated `hx` layer and `resume/resume.css` (`.s-sheet`, `.s-ph`, and `@page { size: A4; margin: 0 }` for RESUME-002 (part 3 of this change)). The sheet keeps `overflow: hidden` on screen only. The fit is tested by measuring, so overflow can't be hidden silently.
- **Skills:** the site has one chip row with no Core/Also split (the learning chips carry `hx-chip--learning`), so the résumé's grouping is print wording (Q-036). The lists stay in the print page, and a test checks that they hold the same skills, in the same order, as the site's chips.
- **Single-source check:** a Vitest test reads `resume/index.html`, removes the slots, splits the remaining text into sentences and list items (≥ 20 characters), and looks each up in `dist/index.html`'s text. It skips with a clear message if `dist/` hasn't been built; it always runs in CI after the build step via `test:e2e`'s build, so the e2e spec repeats it.

### Risks / Trade-offs

- [A site fact is worded differently from the résumé frame (e.g. "Aug 2021 → Aug 2026" vs another format)] → "Copy matches the design" fails; the implementer reports the difference, and spec sends it to design (which page is right). No silent rewording.
- [Copy checks and case] → `.hx-cv__h` and the grid's `dt` are uppercased by CSS; the copy test compares `textContent` (source case) with the fixture.
- [Résumé-only text seems to say something the site doesn't] → design confirmed the print wording is intended (Q-036, 2026-12-06): the rule covers facts, and they are all on SITE rev 7 (e.g. "Learning: Java · Go · Rust" = the landing's learning chips). Keep the shared facts single-source.

## Part 3 · Public résumé PDF (was RESUME-002)

### Context

RESUME-001 (part 2 of this change) builds the public print page into `build/resume/` (relative `base`, self-hosted fonts, `@page { size: A4; margin: 0 }`). Playwright's Chromium is a dev dependency (SITE-001). The deploy builds with `npm ci && npm run build` and no browser (SITE-016 (now SITE-022, part 3)).

### Decisions

- **Print:** `scripts/resume/pdf.ts` starts its own `vite preview -c vite.resume.config.ts` on `resumePort()` (`strictPort`, fails naming the port if busy; never `file://`, where Chromium blocks Vite's `crossorigin` CSS and module), opens it, waits for `document.fonts.ready`, measures the sheet (`scrollHeight` ≤ 1123), then calls `page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })`. `pdf-lib` sets the title and author (Chromium sets neither reliably), checks the page count, and the file is written only when every check passes.
- **Committed output:** the PDF is committed in `public/` so deploys need no browser. Alternative: generate it in the deploy job. Rejected: Chromium would have to be installed in the deploy job, for a file that changes rarely. Staleness is caught by `resume-current.spec.ts`, which runs in CI's e2e step: it extracts the PDF text with `pdfjs-dist` in Node and compares it with the print page's `innerText` (from the RESUME-001 (part 2 of this change) preview), both with all whitespace removed, since pdfjs splits text into runs whose joins add or drop spaces.
- **Checks** in a pure module `scripts/resume/pdf-checks.ts` (`pageInfo`, `fontsEmbedded`, `linkTargets`, `textInOrder`, `noPhone`; the apply build of RESUME-003 (now RESUME-007, part 1) skips `noPhone`), used by both `resume:pdf` and `tests/unit/resume-pdf.test.ts`. The unit test reads the committed PDF, so it needs no browser.
- **Overflow hook:** `RESUME_TEST_OVERFLOW=1` makes the print step append paragraphs before measuring, so the failure path is testable without editing content. It is checked by hand in the task (results in the implementation report), not in CI.
- **Reproducibility:** Chromium embeds a creation date, so bytes differ between runs; only text, links, metadata and page count are compared.

### Risks / Trade-offs

- [Someone changes a site fact and forgets the PDF] → the staleness test fails in CI with the command to run.
- [Font rendering in the PDF differs slightly from the frame] → accepted by the epic (Acceptance 1).

## Part 4 · Résumé buttons on the site (was RESUME-004)

### Context

SITE-007 omitted the landing's Résumé button from the markup and SITE-011 (now SITE-023, part 4) the Contact one, each with a scenario asserting no link to `resume.pdf`. RESUME-002 (part 3 of this change) commits `public/resume.pdf`, served at `/portfolio/resume.pdf`.

### Decisions

- **Markup** from the frames: `<a class="hx-btn hx-btn--ghost" href="resume.pdf">Résumé (PDF)</a>`, relative so the `/portfolio/` base applies. Same tab, no `download`, as designed.
- **Tests:** update the SITE-007 and SITE-011 (now SITE-023, part 4) scenarios as in this delta, and their copy fixtures; SITE-012 (now SITE-023, part 5)'s email-fallback triggers are unaffected (the button isn't a trigger). SITE-015 (now SITE-024, part 2)'s touch-target and keyboard checks cover the new buttons automatically.

- **Archive order:** this change MODIFIES the `landing` and `contact` specs that SITE-007 and SITE-011 (now SITE-023, part 4) create, so it can be archived only after them. Its dependencies ensure that; `openspec validate` notes it until then.

### Risks / Trade-offs

- [The landing's action row wraps differently with four buttons at 390px] → the frame (Mobile) shows four; the SITE-015 (now SITE-024, part 2) no-horizontal-scroll check catches overflow.
