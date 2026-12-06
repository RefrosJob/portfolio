# landing Specification

## Purpose
The landing section: who Robert is, his role, stack, headline facts and ways to reach him, on the first screen.

## Requirements

### Requirement: Landing content as designed
The landing SHALL show, in this order: the status pill (`Open to work` · `full-time & contracts · Tallinn`), the `h1` `Robert Efros`, the role on two lines (`Full-stack engineer, frontend-leaning` / `specialising in React, TypeScript and Node`), the lede, the CTAs, the stack chips, the portrait and four fact tiles, with exactly the text of the design's Landing frame (rev 7).

#### Scenario: Copy matches the design
- **WHEN** the built page is opened
- **THEN** the landing's status, role, lede, CTA labels, chip labels and fact tiles equal the strings in `tests/e2e/fixtures/copy/landing.ts`, including the lede `I turn detailed designs into fast, polished interfaces and build the services behind them, and I'm always open to new stacks and new kinds of products. Five years on betting products for US clients at Coolbet; most recently, org-structure tools at Yester.` and the tile `2 wks` / `From joining Yester to code in production, in Vue, a framework new to me`

### Requirement: Calls to action
The landing SHALL offer `Email me` (primary button, `mailto:` the public address), `Résumé (PDF)` (ghost button, `resume.pdf`), `LinkedIn` (`https://www.linkedin.com/in/robert-efros-67ab95217`) and `GitHub` (`https://github.com/RefrosJob`) as ghost buttons, opening in the same tab.

#### Scenario: CTA targets
- **WHEN** the landing's CTAs are read
- **THEN** there are exactly four, in that order, with those labels and hrefs, and none has `target="_blank"`

#### Scenario: Résumé opens the PDF
- **WHEN** the landing's `Résumé (PDF)` button's resolved `href` is requested (`request.get`, not a navigation, which downloads in headless Chromium)
- **THEN** the URL is `/portfolio/resume.pdf` and the response is 200 with content type `application/pdf`

### Requirement: Stack chips
The stack list SHALL be labelled "Stack: core, then currently learning" and show core chips `TypeScript`, `React`, `Vue`, `Node.js`, `PostgreSQL`, `HTML / CSS`, `Python`, `C# / .NET`, then learning chips `Java`, `Go`, `Rust` in the outlined learning style.

#### Scenario: Chips in order with the learning style
- **WHEN** the stack list is read
- **THEN** it has the accessible name "Stack: core, then currently learning", the 11 chips in that order, and exactly the last three carry the learning style

### Requirement: Portrait
The portrait SHALL be the hex-clipped photo with the alt text `Robert Efros`, served from the site with explicit width and height so it causes no layout shift.

#### Scenario: Portrait loads
- **WHEN** the landing is shown
- **THEN** the portrait image has alt `Robert Efros`, `width` and `height` attributes, and has finished loading with a natural width above 0

### Requirement: Responsive landing
At ≥ 721px the text and the portrait SHALL sit side by side and the fact tiles SHALL form one row of four. At ≤ 720px everything SHALL be one column, with the portrait first (168px wide, start-aligned, above the status pill; design `site.css`, Q-038) and the tiles in a 2×2 grid. The portrait SHALL stay after the text column in the DOM, as in the Landing frame; only its visual position moves.

#### Scenario: Desktop and phone layouts
- **WHEN** the landing is shown at 1440×900 and at 390×844
- **THEN** at 1440 the portrait's left edge is right of the lede's right edge and the four tiles share one top position; at 390 the portrait's bottom is above the status pill's top, its left edge lines up with the status pill's left edge, it is 168px wide, and the tiles have two distinct top positions
- **AND** at both sizes the portrait's `.s-landing__aside` comes after `.s-landing__main` in the DOM

#### Scenario: Name size per breakpoint
- **WHEN** the landing is shown at 1440×900 and at 390×844
- **THEN** the name `h1`'s computed `font-size` / `line-height` are `72px` / `76px` at 1440 and `48px` / `52px` at 390 (design `site.css`, `display-xl`; Q-037)

### Requirement: Load stagger and reduced motion
The landing's text column SHALL rise in on load in sequence (60ms apart). With reduced motion, everything SHALL be shown at rest at once.

#### Scenario: Reduced motion shows everything at once
- **WHEN** the page is opened with `prefers-reduced-motion: reduce`
- **THEN** immediately after load every landing child has computed opacity 1 and no transform

#### Scenario: Content visible after the stagger
- **WHEN** the page is opened with no motion preference and 1.5s pass
- **THEN** every landing child has computed opacity 1
