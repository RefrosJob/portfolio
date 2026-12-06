# page-shell Specification

## Purpose
The frame of the single page: the order and anchors of its sections, the sticky nav, the section headers and footer, in-page navigation, keyboard focus and the responsive limits every section lives inside.

## Requirements

### Requirement: Section order and anchors
The page SHALL contain, in the main document and in this order: the landing section with id `top`, labelled by the page's only `h1` (`Robert Efros`), then sections with ids `about`, `experience`, `projects`, `agentic-ai`, `gamedev`, `contact`, each labelled by its `h2` through `aria-labelledby`.

#### Scenario: Sections are in the main document
- **WHEN** the page's DOM is inspected
- **THEN** every section id above is found by `document.getElementById`, in that document order, and no section is inside a shadow root or an iframe

### Requirement: Section headers
Each of the six sections SHALL open with a section header, a mono index label and then the `h2`, with exactly this copy (design rev 6):

| id | label | h2 |
|---|---|---|
| about | `01 // About` | Interfaces first, with the whole stack behind them |
| experience | `02 // Experience` | Where I've built things |
| projects | `03 // Projects` | Selected work |
| agentic-ai | `04 // Agentic AI` | How I build with agents |
| gamedev | `05 // Gamedev` | Games, built with agents |
| contact | `06 // Contact` | Let's build something |

#### Scenario: Sections in order with exact headings
- **WHEN** the built page is opened
- **THEN** the sections appear in the order above, each section's `aria-labelledby` resolves to its `h2` with exactly the text in the table, its label text is exactly as in the table, and the page has exactly one `h1`, with the text `Robert Efros`

### Requirement: Sticky nav
The page SHALL have a 64px-high nav, labelled "Sections", that stays at the top of the viewport while the page scrolls. It SHALL show the brand (a hex mark and `robert.efros`, linking to `#top`) and, at viewport widths of 721px and more, six links in this order: About, Experience, Projects, Agentic AI, Gamedev, Contact, pointing to `#about`, `#experience`, `#projects`, `#agentic-ai`, `#gamedev`, `#contact`. At 720px and less, the six links SHALL be hidden.

#### Scenario: Nav stays on top while scrolling
- **WHEN** the page is scrolled down by 2000px at 1440×900
- **THEN** the nav's bounding box top is 0, its height is 64px, and it is drawn above the section content

#### Scenario: Desktop links
- **WHEN** the page is opened at 1440×900
- **THEN** the nav shows the brand and the six links with exactly those names, order and targets

#### Scenario: Links hidden on phones
- **WHEN** the page is opened at 390×844
- **THEN** the brand is visible and none of the six nav links is visible

### Requirement: In-page links
Nav links, the brand and "Back to top" SHALL be plain anchors (`<a href="#id">`) that work without JavaScript. Following one SHALL bring its target into view with the heading below the sticky nav (64px scroll margin), and update the URL hash. Scrolling SHALL be smooth when scripting is enabled and the user does not prefer reduced motion; otherwise in-page links SHALL jump (no smooth scroll without JavaScript, so a deep link's load-time scroll cannot race the web-font swap). Loading the page with a hash SHALL open it at that section.

#### Scenario: Each nav link reaches its section
- **WHEN** at 1440×900 each of the six nav links is clicked in turn
- **THEN** after each click the URL hash equals the link's target, and the target section's `h2` is inside the viewport with its top at or below 64px

#### Scenario: Brand and Back to top return to the top
- **WHEN** the page is scrolled to the bottom and the brand is clicked, and again when "Back to top" is clicked, at 1440×900 and at 390×844
- **THEN** each time the page ends at scroll position 0 and the `h1` is visible

#### Scenario: Deep link opens at its section
- **WHEN** `/portfolio/#gamedev` is loaded directly
- **THEN** the Gamedev `h2` is inside the viewport with its top at or below 64px

#### Scenario: Links work without JavaScript
- **WHEN** the page is opened with JavaScript disabled at 1440×900 and the Contact link is clicked
- **THEN** the URL hash is `#contact` and the Contact `h2` is inside the viewport below the nav

#### Scenario: Smooth scrolling follows the motion preference
- **WHEN** the page is opened with `prefers-reduced-motion: no-preference`, and again with `reduce`
- **THEN** the root element's computed `scroll-behavior` is `smooth` in the first case and `auto` in the second

#### Scenario: Deep links jump without JavaScript
- **WHEN** the page is opened with JavaScript disabled and `prefers-reduced-motion: no-preference`, at 1440×900 and at 390×844
- **THEN** the root element's computed `scroll-behavior` is `auto`

### Requirement: Footer
The Contact section SHALL end with the footer: `Robert Efros · Tallinn · 2026` and a `Back to top ↑` link to `#top`; the two sit side by side above 720px and stack at 720px and less.

#### Scenario: Footer content
- **WHEN** the built page is opened
- **THEN** the footer is the last element of the Contact section and contains exactly the text `Robert Efros · Tallinn · 2026` and a link with text `Back to top ↑` and href `#top`

### Requirement: Keyboard focus
Every link in the shell SHALL be reachable by Tab in visual order and SHALL show the design-system focus ring when focused by keyboard.

#### Scenario: Tab order and focus ring
- **WHEN** at 1440×900 the user presses Tab from the start of the page
- **THEN** focus moves to the brand, then the six nav links in order, and each focused link has a visible 2px solid outline in the accent colour (`rgb(255, 176, 46)`)

### Requirement: Responsive limits
The page SHALL not scroll horizontally at any viewport width from 320 to 1920px and SHALL use the design system's single breakpoint at 720px.

#### Scenario: No horizontal scroll
- **WHEN** the page is opened at widths 320, 390, 720, 1024, 1440 and 1920px
- **THEN** at each width the document's `scrollWidth` is not greater than the viewport width

#### Scenario: Accessibility scan of the shell
- **WHEN** an axe scan runs at 1440×900 and at 390×844
- **THEN** it reports no `serious` or `critical` violation
