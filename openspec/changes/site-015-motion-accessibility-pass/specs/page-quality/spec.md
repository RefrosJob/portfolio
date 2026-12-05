# Spec Delta

## Purpose
Page-wide guarantees the finished site must keep: motion only where wanted, accessibility for keyboard and assistive technology, nothing private published, and the Lighthouse performance bar, all enforced as gates.

## ADDED Requirements

### Requirement: Reveals never hide content
Every section block SHALL use the design system's scroll reveal. Content SHALL be visible at rest wherever scroll-driven animation is unsupported or reduced motion is preferred.

#### Scenario: Unsupported browsers show everything
- **WHEN** the page is loaded with `animation-timeline` support removed (a test stylesheet sets `.hx-reveal { animation: none }` under `@supports not (animation-timeline: view())`, emulated by an init script overriding `CSS.supports`)
- **THEN** every section block has computed opacity 1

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

### Requirement: Nothing private is published
The rendered page SHALL contain no phone number, birth date, gender, link to a HouseholdManager repository, plan-usage figure or bracketed placeholder.

#### Scenario: Privacy scan
- **WHEN** the page's visible text, attribute values and link URLs are scanned
- **THEN** there is no match for a phone pattern (7 or more digits with optional spaces, dashes or a leading +), `born`/date-of-birth patterns, `gender`, a URL containing `householdmanager`, `% of plan` or `usage` figures, or text in square brackets

### Requirement: Lighthouse bar
On the production build, mobile Lighthouse (median of 3 runs) SHALL score at least Performance 90, Accessibility 95, Best Practices 95 and SEO 90. A lower score SHALL fail the gate.

#### Scenario: Lighthouse gate
- **WHEN** `npm run test:lighthouse` runs against the preview server
- **THEN** it prints the four median scores and exits 0 only if each meets its threshold
