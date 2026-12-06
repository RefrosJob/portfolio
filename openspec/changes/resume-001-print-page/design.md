# Design

## Context

RESUME rev 3's *Main* frame is static markup using DS `hx-cv-*` classes under `data-theme="print"`; `resume.css` holds the compiled print tokens and the page rules `.s-sheet` (794 × 1123, padding 50/60/44px) and `.s-ph`. The site (SITE-005 to SITE-014) is static `index.html` with no content layer; SITE-002 compiles dark tokens only and extracts the `hx-*` layer (which already includes the `hx-cv-*` block). Fonts are self-hosted by SITE-003 (`src/styles/fonts.css`). Most facts on the résumé are on the site verbatim (Experience: titles, companies, dates, tags, education; About: languages, the reference; Contact and Landing: links). Some text is résumé-only: the role line, availability, profile, the bullets as worded for print, the projects one-liners and the skills groups.

## Decisions

- **The built site is the content source** for shared facts, through `data-cv` attributes. Alternative: a TS content module rendered into both pages. Rejected: it would restructure every SITE section task (several are Ready or in flight) for the same result. The attributes add no visible change, and the site's copy fixtures keep guarding its text.
- **Key table** (each key is on exactly one site element; link keys take the `href`):

  | Key | Site element |
  |---|---|
  | `email` | Contact address link (`mailto:`) |
  | `linkedin`, `github` | Contact profile links |
  | `site` | `link[rel=canonical]` (SITE-004) |
  | `job.yester.title`, `.company`, `.dates`, `.place`, `.tags` | Experience, Yester entry |
  | `job.coolbet.title`, `.company`, `.dates`, `.place`, `.tags` | Experience, Coolbet entry |
  | `edu.tartu.name`, `.detail`, `.school`, `.years` | Experience, education |
  | `edu.tthk.name`, `.detail`, `.school`, `.years` | Experience, education |
  | `languages` | About, languages line |
  | `reference.quote`, `reference.by` | About, the quote's first sentence and its attribution |

  If a site element holds more than the fact (for example a date range plus a place), the implementer wraps the fact in a `span` with the key, with no visible change. A link's display text on the résumé is derived from its `href` (scheme, `www.` and trailing `/` dropped), as the frame shows.
- **Rendering:** `vite.resume.config.ts` (root `resume/`, `base: './'`, out `build/resume/`) with a plugin whose `transformIndexHtml` calls `fillSlots(template, extractFacts(dist/index.html))`. `npm run build` runs the site build, then the print page build. `extractFacts` uses jsdom (already a dev dependency) and normalises whitespace.
- **Styles:** `resume/main.ts` imports `src/styles/fonts.css`, `src/styles/generated/tokens-print.css`, the generated `hx` layer and `resume/resume.css` (`.s-sheet`, `.s-ph`, and `@page { size: A4; margin: 0 }` for RESUME-002). The sheet keeps `overflow: hidden` on screen only. The fit is tested by measuring, so overflow can't be hidden silently.
- **Print tokens:** `compileTokens(tokens, theme = 'dark')`; the print run writes `tokens-print.css`. Golden fixture from the design's `resume.css` `:root` (only the token properties).
- **Skills:** the site has one chip row with no Core/Also split (the learning chips carry `hx-chip--learning`), so the résumé's grouping is print wording (Q-036). The lists stay in the print page, and a test checks that they hold the same skills, in the same order, as the site's chips.
- **Single-source check:** a Vitest test reads `resume/index.html`, removes the slots, splits the remaining text into sentences and list items (≥ 20 characters), and looks each up in `dist/index.html`'s text. It skips with a clear message if `dist/` hasn't been built; it always runs in CI after the build step via `test:e2e`'s build, so the e2e spec repeats it.

## Risks / Trade-offs

- [A site fact is worded differently from the résumé frame (e.g. "Aug 2021 → Aug 2026" vs another format)] → "Copy matches the design" fails; the implementer reports the difference, and spec sends it to design (which page is right). No silent rewording.
- [Résumé-only text seems to say something the site doesn't] → design confirmed the print wording is intended (Q-036, 2026-12-06): the rule covers facts, and they are all on SITE rev 7 (e.g. "Learning: Java · Go · Rust" = the landing's learning chips). Keep the shared facts single-source.
