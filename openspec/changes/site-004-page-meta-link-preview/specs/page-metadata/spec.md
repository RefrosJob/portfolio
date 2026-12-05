# Spec Delta

## Purpose
The page's document metadata: its search description, canonical address, and the preview card (image, title, description) that LinkedIn and other sites show when its URL is shared.

## ADDED Requirements

### Requirement: Search description and canonical URL
The page SHALL have a meta description equal to the landing lede as plain text, and a canonical link to `https://refrosjob.github.io/portfolio/`.

#### Scenario: Description and canonical present
- **WHEN** the built page's `<head>` is read
- **THEN** `meta[name="description"]` content is exactly `I turn detailed designs into fast, polished React and TypeScript interfaces, and build the Node services behind them. Five years on betting products for US clients at Coolbet; most recently, org-structure tools at Yester.` and `link[rel="canonical"]` href is `https://refrosjob.github.io/portfolio/`

### Requirement: Open Graph tags
The page SHALL declare Open Graph tags: `og:type` `website`, `og:site_name` `Robert Efros`, `og:title` `Robert Efros · Full-stack engineer`, `og:description` equal to the meta description, `og:url` `https://refrosjob.github.io/portfolio/`, `og:image` `https://refrosjob.github.io/portfolio/og-image.png`, `og:image:width` `1200`, `og:image:height` `630`, and `og:image:alt` `Robert Efros · Full-stack engineer, frontend-leaning · React · TypeScript · Node`.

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

### Requirement: No favicon request
The page SHALL declare an inline empty icon so that no request is made for a favicon file.

#### Scenario: No favicon fetched
- **WHEN** the built page is opened
- **THEN** no request is made for `/favicon.ico` or any other icon file, and no console error is logged
