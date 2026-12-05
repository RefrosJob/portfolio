# Design

## Context

SITE-001 created `index.html` with `lang`, viewport and the final `<title>`. Vite copies `public/` into `dist/` as-is (no hashing). With `base: '/portfolio/'`, a root-relative reference such as `/favicon.svg` in `index.html` is rewritten to `/portfolio/favicon.svg`. Link-preview crawlers need absolute URLs, and the production origin is fixed (`https://refrosjob.github.io/portfolio/`, R12), so the Open Graph values are written literally. Design rev 6 (approved 2026-12-06) changed the lede and the role line (rev 5 copy) and added the favicon (Q-034).

## Goals / Non-Goals

**Goals:** static, correct meta in `index.html`; the approved image and icons, unaltered.

**Non-Goals:** templating meta from a config file (one page, fixed values); per-environment URLs (preview builds also point at production, which is what a crawler should see).

## Decisions

- **Literal tags in `index.html`**, as listed in the spec and grouped: description and canonical, icons, Open Graph, Twitter. The description is the lede without the `<strong>` markup. Alternative (a Vite plugin injecting meta from TS constants) rejected: more code for fixed text.
- **`og:image:alt`** uses the frame's own visible text: the name, then the role line's two lines, joined with ` · `. No new copy.
- **Icons:** `<link rel="icon" href="/favicon.svg" type="image/svg+xml">` and `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`. Vite prefixes the base. No `.ico` fallback: every current browser takes the SVG, and the link stops the default `/favicon.ico` request.
- **Files:** `public/og-image.png`, `public/favicon.svg`, `public/apple-touch-icon.png`, copied byte-for-byte from `Features/SITE/assets/`. The e2e test reads PNG IHDR bytes (width at offset 16, height at 20) from the served responses. The byte-identity checks are a manual `cmp`, recorded in the implementation report (CI has no vault).

## Risks / Trade-offs

- [LinkedIn caches previews for about 7 days] → the deploy task runs the Post Inspector after the first deploy to refresh it.
- [The image shows "Open to work"; once the user is hired it's out of date] → it changes with the site's status copy, through design.
- [Copy changes again in a later revision] → the description and alt text sit in one place (`index.html`) and the test holds the exact strings, so a revision is a two-line amendment.
