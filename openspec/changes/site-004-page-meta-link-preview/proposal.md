# SITE-004 — Page meta, link preview and icons

## Why

Recruiters arrive from LinkedIn: the preview card a shared link shows (image, title, description) is the first thing they see (Q-026, R14). Search engines need a description and a canonical URL for the Lighthouse SEO bar (Q-028). Browsers and phones need the site's icon (Q-034). The design rev 6 *Link preview* and *Favicon* frames and their exported files define all three.

## What Changes

- `<head>` gains the meta description (the rev 6 landing lede), the canonical URL, Open Graph tags (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image` with width, height and alt) and Twitter card tags (`summary_large_image`).
- The 1200×630 preview image from the vault (`Features/SITE/assets/og-image.png`, regenerated for rev 5/6 with the new role line) is served at a stable, unhashed URL: `/portfolio/og-image.png`.
- The favicon (`favicon.svg`, the nav's hex mark on a dark tile) and the 180×180 `apple-touch-icon.png` are served unhashed and linked from `<head>`.

Out of scope:
- Checking the live card in LinkedIn's Post Inspector (Acceptance 11): needs the deployed URL, done in the deploy task.
- `theme-color` or a web manifest: not in the design.
- The `<title>` text: already set by SITE-001 (same text as `og:title`).
- The landing's own lede and role line on the page: the Landing task (batch 2).

## Capabilities

### New Capabilities
- `page-metadata`: the page's document metadata, search description, icons, and the link preview card shown when its URL is shared.

### Modified Capabilities
None.

## Impact

- `index.html` (`<head>` only). New: `public/og-image.png`, `public/favicon.svg`, `public/apple-touch-icon.png` (byte-for-byte copies from the vault).
- Tests: `tests/e2e/page-metadata.spec.ts`.

## Pipeline

- Task ID: SITE-004
- Epic: [[Epics/SITE]]
- Design: SITE rev 6, *Link preview · 1200 × 630* frame (`Features/SITE/artifacts/project/LinkPreview.dc.html`) and its export `Features/SITE/assets/og-image.png`; *Favicon* frame (`Favicon.dc.html`) and its exports `favicon.svg`, `apple-touch-icon.png`; landing lede from the *Section · Landing* frame
- Design docs: [[Features/SITE/page-shell]] (Assets, Link preview), [[Features/SITE/landing]] (Lede), [[Features/SITE/note-2026-12-06-rev5-copy]], [[Epics/SITE]] (R14, Acceptance 11), Q-026, Q-034
- Depends on: SITE-001
- Size: S
- Test suites: Playwright `tests/e2e/page-metadata.spec.ts`
