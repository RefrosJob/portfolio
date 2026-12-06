# Design

## Context

RESUME rev 3's *Main* frame is static markup using DS `hx-cv-*` classes under `data-theme="print"`; `resume.css` holds the compiled print tokens (now from RESUME-005) and the page rules `.s-sheet` (794 × 1123, padding 50/60/44px) and `.s-ph`. The site (SITE-005 to SITE-014) is static `index.html` with no content layer; SITE-002 extracts the `hx-*` layer (which already includes the `hx-cv-*` block). Fonts are self-hosted by SITE-003 (`src/styles/fonts.css`).

Compared with SITE rev 7, much of the résumé is on the site word for word: the contacts, the role line (Landing), "Based in Tallinn; open to hybrid or remote." (Contact), the profile's second sentence (Landing lede), Yester's first five bullets and Coolbet's second and third (Experience), the job and education facts, the languages (the Landing fact tile) and the reference. Résumé-only text, in the résumé's own print wording (Q-036): "Open to full-time roles and contracts.", the profile's first sentence, Yester's sixth bullet (the site words it "…, and restored and extended the unit test suite"), Coolbet's first and fourth bullets, the Projects one-liners and the skills grouping.

## Decisions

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
- **Served over http:** Vite's output tags its stylesheet and module `crossorigin`, which Chromium blocks over `file://`. The print page is therefore always opened from `vite preview -c vite.resume.config.ts` on its own port, `RESUME_PORT` (default 4180, `strictPort`, never reused). Playwright gets a second `webServer` for it, listed after the site's (whose `npm run build` builds both, so `build/resume/` exists when the resume preview starts), and `tests/e2e/resume-page.spec.ts` opens `http://localhost:<RESUME_PORT>/`. RESUME-002's print script starts its own preview the same way.
- **Styles:** `resume/main.ts` imports `src/styles/fonts.css`, `src/styles/generated/tokens-print.css` (RESUME-005), the generated `hx` layer and `resume/resume.css` (`.s-sheet`, `.s-ph`, and `@page { size: A4; margin: 0 }` for RESUME-002). The sheet keeps `overflow: hidden` on screen only. The fit is tested by measuring, so overflow can't be hidden silently.
- **Skills:** the site has one chip row with no Core/Also split (the learning chips carry `hx-chip--learning`), so the résumé's grouping is print wording (Q-036). The lists stay in the print page, and a test checks that they hold the same skills, in the same order, as the site's chips.
- **Single-source check:** a Vitest test reads `resume/index.html`, removes the slots, splits the remaining text into sentences and list items (≥ 20 characters), and looks each up in `dist/index.html`'s text. It skips with a clear message if `dist/` hasn't been built; it always runs in CI after the build step via `test:e2e`'s build, so the e2e spec repeats it.

## Risks / Trade-offs

- [A site fact is worded differently from the résumé frame (e.g. "Aug 2021 → Aug 2026" vs another format)] → "Copy matches the design" fails; the implementer reports the difference, and spec sends it to design (which page is right). No silent rewording.
- [Copy checks and case] → `.hx-cv__h` and the grid's `dt` are uppercased by CSS; the copy test compares `textContent` (source case) with the fixture.
- [Résumé-only text seems to say something the site doesn't] → design confirmed the print wording is intended (Q-036, 2026-12-06): the rule covers facts, and they are all on SITE rev 7 (e.g. "Learning: Java · Go · Rust" = the landing's learning chips). Keep the shared facts single-source.
