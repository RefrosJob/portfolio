# page-quality Specification

## Purpose
Page-wide guarantees the finished site must keep: motion only where wanted, accessibility for keyboard, touch and assistive technology, and nothing private published, enforced as tests.

## Requirements

### Requirement: Reveals never hide content
Every section block except the landing SHALL carry the design system's scroll reveal class `hx-reveal`, as the frames do (the landing uses `hx-stagger`, as in its frame). No rule outside the design system's `@supports (animation-timeline: view())` block SHALL hide a revealed block, so content is visible wherever the reveal animation doesn't run.

#### Scenario: Every block reveals
- **WHEN** the section blocks are listed (each section's direct content container, as in the frames), for every section except the landing
- **THEN** each has the class `hx-reveal`, and the landing's container has `hx-stagger`

#### Scenario: Reveals end visible
- **WHEN** in Chromium each `.hx-reveal` element in turn is scrolled to the top of the viewport (`scrollIntoView({ block: 'start' })`, then two animation frames)
- **THEN** that element has computed opacity 1 and no translate (the reveal is tied to scroll position, so blocks below the viewport may be at their start state, which isn't checked)

#### Scenario: Visible without the animation
- **WHEN** a test stylesheet sets `.hx-reveal { animation: none !important }` (what a browser without scroll-driven animations gets)
- **THEN** every `.hx-reveal` element has computed opacity 1 and no transform that moves it out of place

### Requirement: Reduced motion is static
With `prefers-reduced-motion: reduce` the page SHALL run no animation or transition.

#### Scenario: No running animations
- **WHEN** the page is opened with reduced motion, scrolled to the bottom and back, and the pointer is moved over the landing
- **THEN** `document.getAnimations()` returns no running animation

### Requirement: Page-wide accessibility
The whole page SHALL pass axe without serious or critical violations at both viewports. Every link and button SHALL be reachable by keyboard with a visible focus ring. Every image SHALL have alt text or be hidden as decorative.

#### Scenario: Full-page axe
- **WHEN** axe scans the whole page (after scrolling it fully, so lazy images load) at 1440×900 and 390×844
- **THEN** it reports no `serious` or `critical` violation

#### Scenario: Keyboard reach
- **WHEN** Tab is pressed repeatedly from the top at 1440×900
- **THEN** every visible link and button receives focus once, each with an outline at least 2px wide

#### Scenario: Images described
- **WHEN** every `img` and `[role="img"]` is listed
- **THEN** each has a non-empty accessible name or is inside an `aria-hidden` element

#### Scenario: No horizontal scroll anywhere
- **WHEN** the page is opened at 320, 390, 720, 1024, 1440 and 1920px and scrolled to the bottom
- **THEN** `scrollWidth` never exceeds the viewport width

### Requirement: Touch targets on phones
At phone width every link and button outside running prose SHALL have a hit area at least 44px high and 44px wide. Links inside a paragraph of text are exempt.

#### Scenario: Targets are large enough
- **WHEN** at 390×844 every visible `a` and `button` not inside a paragraph (`el.closest('p') === null`) is measured, including any hit-area extension (`::before`/`::after` with absolute position, or padding)
- **THEN** each hit area is at least 44×44px, except elements in the test's named exemption list; the failure message names each element that is smaller

### Requirement: Nothing private is published
The rendered page SHALL contain no phone number, birth date, gender, link to a HouseholdManager repository, plan-usage figure, bracketed placeholder or local file path. The approved Agentic AI caption "… usage figures removed" SHALL pass.

#### Scenario: Privacy scan
- **WHEN** the page is scanned, where *text* means the visible text plus `<a href>`, and the `alt`, `aria-label` and `title` attributes and `<meta>` `content`, and *everything* means the text plus every attribute value
- **THEN** there is no match for:
  - phone, in text: `/\+?\d[\d\s-]{6,}\d/`
  - birth date, in text: `/\b(born|date of birth|DOB)\b/i`
  - gender, in text: `/\bgender\b/i`
  - HouseholdManager repository, in `href`: `/householdmanager/i`
  - usage figures, in text: a number with `%` within 40 characters of `plan`, `usage`, `limit` or `tokens` (`/\d+(\.\d+)?\s*%[^.]{0,40}\b(plan|usage|limit|tokens)\b|\b(plan|usage|limit|tokens)\b[^.]{0,40}\d+(\.\d+)?\s*%/i`), or a token count (`/\d[\d,.]*\s*k?\s*tokens\b/i`)
  - placeholder, in visible text: `/\[[^\]]+\]/`
  - local path, in everything: `/home/`, `/mnt/`, `~/.config`, `C:\\Users`, `herdr`, `.claude/`

#### Scenario: Approved copy passes
- **WHEN** the scan runs on the built page
- **THEN** the Agentic AI caption "PipeBoard, the pipeline's dashboard: this very project · usage figures removed" produces no match
