# Spec Delta

## ADDED Requirements

### Requirement: Axe scans wait only for time-based animations
The browser tests' axe helper SHALL wait for every finite animation on a document timeline to finish before scanning, and SHALL NOT wait for animations on a scroll or view timeline, which only finish when their element is scrolled into view (SITE-007 PR review, F1).

#### Scenario: Scroll-driven animation does not hold the scan
- **WHEN** the helper runs on a page with an element below the fold that has a one-iteration animation with `animation-timeline: view()`, without reduced motion
- **THEN** the helper finishes its scan within 5 seconds without scrolling the page

#### Scenario: Time-based animation is still awaited
- **WHEN** the helper runs on a page with a 600ms one-iteration opacity animation on a document timeline that has just started
- **THEN** the scan starts only after that animation has finished
