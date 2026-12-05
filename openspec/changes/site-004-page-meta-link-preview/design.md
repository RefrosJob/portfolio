# Design

## Context

SITE-001 created `index.html` with `lang`, viewport and the final `<title>`. Vite copies `public/` into `dist/` as-is (no hashing), and with `base: '/portfolio/'` a file at `public/og-image.png` is served at `/portfolio/og-image.png`. Link-preview crawlers need absolute URLs; the production origin is fixed (`https://refrosjob.github.io/portfolio/`, R12), so the values are written literally.

## Goals / Non-Goals

**Goals:** static, correct meta in `index.html`; the approved image, unaltered.

**Non-Goals:** templating meta from a config file (one page, fixed values); per-environment URLs (preview builds also point at production, which is what a crawler should see).

## Decisions

- **Literal tags in `index.html`.** All tags as listed in the spec, grouped: description and canonical, Open Graph, Twitter. The description is the lede without the `<strong>` markup. Alternative (a Vite plugin injecting meta from TS constants) rejected: more code for fixed text.
- **`og:image:alt`** uses the frame's own visible text (name, role line and stack line), joined with ` · `. No new copy is written.
- **Favicon:** `<link rel="icon" href="data:,">`. It shows the browser's default blank icon and makes no request. It goes away when a designed favicon task lands.
- **Image:** `public/og-image.png`, copied byte-for-byte from the vault. The e2e test reads the PNG IHDR bytes (width at offset 16, height at 20) from the served response; the byte-identity check is a manual `cmp` recorded in the implementation report (CI has no vault).

## Risks / Trade-offs

- [LinkedIn caches previews for about 7 days] → the deploy task runs the Post Inspector after the first deploy to refresh it.
- [The image shows "Open to work"; once the user is hired it's out of date] → it changes with the site's status copy, through design.
