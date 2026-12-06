# page-metadata Specification

## Purpose
The page's document metadata: its search description, canonical address, icons, and the preview card (image, title, description) that LinkedIn and other sites show when its URL is shared.

## Requirements

### Requirement: Search description and canonical URL
The page SHALL have a meta description equal to the landing lede (design rev 6) as plain text, and a canonical link to `https://refrosjob.github.io/portfolio/`.

#### Scenario: Description and canonical present
- **WHEN** the built page's `<head>` is read
- **THEN** `meta[name="description"]` content is exactly `I turn detailed designs into fast, polished interfaces and build the services behind them, and I'm always open to new stacks and new kinds of products. Five years on betting products for US clients at Coolbet; most recently, org-structure tools at Yester.` and `link[rel="canonical"]` href is `https://refrosjob.github.io/portfolio/`

### Requirement: Open Graph tags
The page SHALL declare Open Graph tags: `og:type` `website`, `og:site_name` `Robert Efros`, `og:title` `Robert Efros · Full-stack engineer`, `og:description` equal to the meta description, `og:url` `https://refrosjob.github.io/portfolio/`, `og:image` `https://refrosjob.github.io/portfolio/og-image.png`, `og:image:width` `1200`, `og:image:height` `630`, and `og:image:alt` `Robert Efros · Full-stack engineer, frontend-leaning · specialising in React, TypeScript and Node`.

#### Scenario: Open Graph tags present
- **WHEN** the built page's `<head>` is read
- **THEN** each Open Graph tag above is present exactly once with exactly that content, and every image and URL value is an absolute `https://` URL

### Requirement: Twitter card tags
The page SHALL declare `twitter:card` `summary_large_image`, and `twitter:title`, `twitter:description` and `twitter:image` equal to `og:title`, `og:description` and `og:image`.

#### Scenario: Twitter tags mirror Open Graph
- **WHEN** the built page's `<head>` is read
- **THEN** each Twitter tag is present exactly once and its content equals the corresponding Open Graph value

### Requirement: Preview image served at a stable URL
The preview image SHALL be served at `/portfolio/og-image.png` without a content hash in its name, as a 1200×630 PNG identical to the approved design's export.

#### Scenario: Image reachable with the right size
- **WHEN** `/portfolio/og-image.png` is requested from the built site
- **THEN** the response is 200 with content type `image/png`, and the PNG header reports 1200 × 630

#### Scenario: Image is the approved export
- **WHEN** `public/og-image.png` is compared with the vault's `Features/SITE/assets/og-image.png`
- **THEN** the files are byte-identical

### Requirement: Favicon and touch icon
The page SHALL link the designed favicon (`<link rel="icon" type="image/svg+xml">` to `/portfolio/favicon.svg`) and touch icon (`<link rel="apple-touch-icon">` to `/portfolio/apple-touch-icon.png`), both served unhashed and identical to the design's exports, and SHALL make no request for `/favicon.ico`.

#### Scenario: Icons linked and served
- **WHEN** the built page is opened and its icon links are followed
- **THEN** `/portfolio/favicon.svg` returns 200 with content type `image/svg+xml`, `/portfolio/apple-touch-icon.png` returns 200 with content type `image/png` and a 180 × 180 PNG header, no request is made for any `favicon.ico`, and no console error is logged

#### Scenario: Icons are the approved exports
- **WHEN** `public/favicon.svg` and `public/apple-touch-icon.png` are compared with the vault's `Features/SITE/assets/favicon.svg` and `apple-touch-icon.png`
- **THEN** each pair is byte-identical
