# email-fallback Specification

## Purpose
Whenever a visitor uses an email link, a dialog offers the address to copy, so a visitor without a mail app still has a way to write.

## Requirements

### Requirement: Triggers keep the mail link working
Each of the five email links (Landing Email me, phone-menu Email me, Email about a role, Email about a project, the Contact address) SHALL keep its `mailto:` href and default action, and SHALL also open the dialog. Without JavaScript the links SHALL work as plain mailto links and no dialog appears.

#### Scenario: Mail link not cancelled
- **WHEN** the Landing `Email me` is clicked
- **THEN** the click's default action is not prevented (a navigation to the `mailto:` URL is attempted) and the dialog is open

#### Scenario: Every trigger opens the dialog
- **WHEN** each of the five links is activated in turn (opening the phone menu first for its Email me, at 390×844), closing the dialog in between
- **THEN** each time the dialog opens; for the phone menu the menu sheet is closed before the dialog shows

### Requirement: Dialog content
The dialog SHALL show the title "Nothing happened? Write to this email instead!", the text "The button tries to open your mail app. If it didn't, copy the address and write from wherever you read email.", followed by " Suggested subject: Full-time role." or " Suggested subject: Contract work." when opened from those buttons, the address in a box with **Copy**, and **Close**.

#### Scenario: Subject shown only for subject buttons
- **WHEN** the dialog is opened from `Email about a role`, then from `Email about a project`, then from the Landing `Email me`
- **THEN** the text ends with `Suggested subject: Full-time role.`, then `Suggested subject: Contract work.`, then has no suggested subject

### Requirement: Modal behaviour and focus
While open, the dialog SHALL have `role="dialog"`, `aria-modal="true"` and be labelled by its title. Focus SHALL move to Copy on open and stay inside the dialog (Tab cycles Copy → Close), and page scroll SHALL be locked. Close, Escape or a click on the backdrop SHALL close it and return focus to the trigger, or to the menu button when opened from the phone menu.

#### Scenario: Focus in, trapped, and back
- **WHEN** at 1440×900 the Landing `Email me` is focused and activated with Enter, then Tab is pressed three times, then Escape
- **THEN** focus is on Copy after opening, cycles Close → Copy → Close, and after Escape the dialog is closed and focus is on the Landing `Email me`

#### Scenario: Backdrop click and scroll lock
- **WHEN** the dialog is open, the mouse wheel scrolls, and then the backdrop outside the panel is clicked
- **THEN** the page's scroll position doesn't change while open, and the click closes the dialog

#### Scenario: Phone menu returns focus to the menu button
- **WHEN** at 390×844 the dialog is opened from the phone menu's `Email me` and closed with Close
- **THEN** focus is on the menu button and the menu is closed

### Requirement: Copy in the dialog
The dialog's Copy SHALL behave like the Contact Copy: it writes the address, shows **Copied** and "Copied to your clipboard." for about 2.5 seconds, or shows the blocked message and stays **Copy**.

#### Scenario: Copy from the dialog
- **WHEN** Copy in the dialog is clicked with clipboard permission granted
- **THEN** the clipboard holds the address, the button reads `Copied` and the status reads `Copied to your clipboard.`

### Requirement: Layout and motion
At ≥ 721px the dialog SHALL be a centred panel at most 520px wide over the dimmed page. At ≤ 720px it SHALL be a bottom sheet with stretched buttons. The backdrop fades and the panel rises on open, with no animation under reduced motion. The dialog SHALL be mounted as a direct child of `<body>`.

#### Scenario: Desktop panel and phone sheet
- **WHEN** the dialog is open at 1440×900, and at 390×844
- **THEN** at 1440 the panel is at most 520px wide and horizontally centred; at 390 its bottom edge touches the viewport bottom and Copy and Close are each at least 44px high

#### Scenario: Mounted at the root, accessible
- **WHEN** the dialog is open
- **THEN** its root element's parent is `<body>`, and an axe scan with it open reports no `serious` or `critical` violation
