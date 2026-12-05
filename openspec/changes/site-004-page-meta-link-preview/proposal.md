# SITE-004 — Page meta and link preview

## Why

Recruiters arrive from LinkedIn: the preview card a shared link shows (image, title, description) is the first thing they see (Q-026, R14). Search engines also need a description and a canonical URL for the Lighthouse SEO bar (Q-028). The design rev 4 *Link preview* frame and its exported `og-image.png` define the card.

## What Changes

- `<head>` gains the meta description (the landing lede), the canonical URL, Open Graph tags (`og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image` with width, height and alt) and Twitter card tags (`summary_large_image`).
- The 1200×630 preview image from the vault (`Features/SITE/assets/og-image.png`) is served at a stable, unhashed URL: `/portfolio/og-image.png`.
- An empty inline favicon (`data:,`) so browsers don't request a missing `/favicon.ico` (a 404 is logged as a console error and costs Lighthouse Best Practices). A designed favicon is requested from the design role.

Out of scope:
- Checking the live card in LinkedIn's Post Inspector (Acceptance 11): needs the deployed URL, done in the deploy task.
- A designed favicon or touch icon: not in the approved design; requested from the design role (spec → design inbox, 2026-12-05). Its own task once designed.
- `theme-color` or a web manifest: not in the design.
- The `<title>` text: already set by SITE-001 (same text as `og:title`).

## Capabilities

### New Capabilities
- `page-metadata`: the page's document metadata, search description and the link preview card shown when its URL is shared.

### Modified Capabilities
None.

## Impact

- `index.html` (`<head>` only). New: `public/og-image.png` (copied byte-for-byte from the vault).
- Tests: `tests/e2e/page-metadata.spec.ts`.

## Pipeline

- Task ID: SITE-004
- Epic: [[Epics/SITE]]
- Design: SITE rev 4, *Link preview · 1200 × 630* frame (`Features/SITE/artifacts/project/LinkPreview.dc.html`) and its export `Features/SITE/assets/og-image.png`; landing lede from the *Section · Landing* frame
- Design docs: [[Features/SITE/page-shell]] (Link preview), [[Features/SITE/landing]] (Lede), [[Epics/SITE]] (R14, Acceptance 11)
- Depends on: SITE-001
- Size: S
- Test suites: Playwright `tests/e2e/page-metadata.spec.ts`
