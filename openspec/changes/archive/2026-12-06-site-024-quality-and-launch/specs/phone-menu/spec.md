# Spec Delta

## ADDED Requirements

### Requirement: No menu button without JavaScript
When scripting is off, the menu button SHALL NOT be shown at any width, so the page never shows a control that does nothing. With scripting on, the button SHALL appear as before (shown at ≤ 720px, hidden above), without first being hidden and then appearing while the page loads. Without JavaScript, the brand link, the section ids and deep links SHALL keep working as plain anchors.

#### Scenario: Phone without JavaScript
- **WHEN** the page is opened at 390×844 in a browser context with JavaScript disabled
- **THEN** `.hx-menu-btn` is not visible (its computed `display` is `none`), the sheet `#menu-sheet` is not visible, and there is no horizontal scroll
- **AND** clicking the brand link from a scrolled position brings `#top` into view

#### Scenario: Phone with JavaScript is unchanged
- **WHEN** the page is opened at 390×844 with JavaScript enabled
- **THEN** `.hx-menu-btn` is visible, its computed `display` is `inline-flex`, and it opens the sheet

#### Scenario: Deep link without JavaScript
- **WHEN** `/portfolio/#gamedev` is opened at 390×844 with JavaScript disabled
- **THEN** the Gamedev section heading is in view and not under the sticky bar

#### Scenario: Desktop without JavaScript
- **WHEN** the page is opened at 1440×900 with JavaScript disabled
- **THEN** `.hx-menu-btn` is not visible and the six nav links are visible
