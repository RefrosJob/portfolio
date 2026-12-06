# phone-menu Specification

## Purpose
On narrow viewports a menu button in the nav opens a sheet with the section links and an email button, so phone visitors can move around the page.

## Requirements

### Requirement: Menu button on narrow viewports
At viewport widths of 720px and less the nav SHALL show a menu button of at least 44×44px with `aria-label` "Open menu", `aria-expanded="false"` and `aria-controls` naming the sheet; at 721px and more the button SHALL be hidden.

#### Scenario: Button shown on phones only
- **WHEN** the page is opened at 390×844, and again at 1440×900
- **THEN** at 390 the button is visible, at least 44×44px, with label "Open menu" and `aria-expanded="false"`; at 1440 it is not visible

### Requirement: Sheet contents
The sheet SHALL sit under the nav and contain, in order, links About, Experience, Projects, Agentic AI, Gamedev, Contact (to `#about`, `#experience`, `#projects`, `#agentic-ai`, `#gamedev`, `#contact`), each a row at least 48px high, followed by a primary button "Email me" linking with `mailto:` to the public email address used in the design's Nav frame.

#### Scenario: Sheet links and button
- **WHEN** at 390×844 the menu is open
- **THEN** the sheet shows the six links in that order, each at least 48px high, and then an "Email me" link whose href starts with `mailto:`

### Requirement: Open and close
Activating the menu button SHALL open the sheet and set the button's label to "Close menu" and `aria-expanded="true"`; activating it again SHALL close the sheet and restore "Open menu" and `aria-expanded="false"`. While closed, the sheet SHALL be hidden from view and from assistive technology.

#### Scenario: Open and close with the button
- **WHEN** at 390×844 the menu button is tapped, and then tapped again
- **THEN** after the first tap the sheet is visible and the button reads "Close menu" with `aria-expanded="true"`; after the second tap the sheet is hidden and the button reads "Open menu" with `aria-expanded="false"`

#### Scenario: Closed sheet is not reachable
- **WHEN** the sheet is closed and the user tabs through the page at 390×844
- **THEN** no sheet link receives focus and the sheet is absent from the accessibility tree

### Requirement: A link closes the sheet and reaches its section
Activating a sheet link SHALL close the sheet, bring the section into view below the 64px nav (native anchor navigation, hash updated), and move focus to that section so keyboard and screen-reader users continue from there.

#### Scenario: Menu link to Gamedev
- **WHEN** at 390×844 the menu is opened and "Gamedev" is tapped
- **THEN** the sheet is hidden, the URL hash is `#gamedev`, the Gamedev `h2` is inside the viewport with its top at or below 64px, and the focused element is the Gamedev section

### Requirement: Escape and resize close the sheet
Pressing Escape while the sheet is open SHALL close it and return focus to the menu button. Widening the viewport past 720px while the sheet is open SHALL close it.

#### Scenario: Escape closes and returns focus
- **WHEN** at 390×844 the menu is opened with the keyboard and Escape is pressed
- **THEN** the sheet is hidden, `aria-expanded` is `false`, and the menu button has focus

#### Scenario: Resize to desktop closes
- **WHEN** the menu is open at 390×844 and the viewport is resized to 1024×768
- **THEN** the sheet is hidden and `aria-expanded` is `false`; resizing back to 390 shows the closed button

### Requirement: Keyboard order and accessibility of the open menu
With the sheet open, Tab SHALL move from the menu button into the sheet's links in order and then to the Email me button; the open menu SHALL pass the accessibility scan.

#### Scenario: Tab into the sheet
- **WHEN** at 390×844 the menu is opened with Enter on the focused button and Tab is pressed seven times
- **THEN** focus visits About, Experience, Projects, Agentic AI, Gamedev, Contact and Email me in that order, each with the visible focus ring

#### Scenario: Accessibility scan with the menu open
- **WHEN** an axe scan runs at 390×844 with the sheet open
- **THEN** it reports no `serious` or `critical` violation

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
