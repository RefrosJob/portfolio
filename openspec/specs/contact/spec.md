# contact Specification

## Purpose
The Contact section: two offers with subject-prefilled email buttons, the address to write to directly with a Copy button, and the profile links.

## Requirements

### Requirement: Offer cards
The section SHALL show two cards, `Hire me` / "A full-time role" and `Contract` / "A project or a contract", with exactly the text of the Contact frame (rev 7). Their buttons SHALL be `Email about a role` → `mailto:<public address>?subject=Full-time%20role` and `Email about a project` → `mailto:<public address>?subject=Contract%20work`.

#### Scenario: Offer copy and links
- **WHEN** the built page is opened
- **THEN** the cards' text equals `tests/e2e/fixtures/copy/contact.ts` (the full-time card says `Frontend or full-stack, in React, TypeScript and Node or a stack that's new to me. Based in Tallinn; open to hybrid or remote.`), and the two buttons have exactly those labels and hrefs

### Requirement: Direct address with Copy
Under `Or write directly` the section SHALL show the public address as a `mailto:` link and an inline **Copy** button. Activating Copy SHALL write the address to the clipboard, change the label to **Copied** and show "Copied to your clipboard." in a `role="status"` line for about 2.5 seconds, then reset. If writing fails or the Clipboard API is missing, it SHALL show "Copying is blocked here: select the address and press Ctrl+C." and keep the label **Copy**.

#### Scenario: Copy succeeds
- **WHEN** at 1440×900, with clipboard permission granted, Copy is clicked
- **THEN** the clipboard holds exactly the address, the button reads `Copied`, the status reads `Copied to your clipboard.`, and after 3 seconds the button reads `Copy` and the status is empty

#### Scenario: Copy blocked
- **WHEN** the Clipboard API rejects the write
- **THEN** the status reads `Copying is blocked here: select the address and press Ctrl+C.` and the button reads `Copy`

#### Scenario: Copy on phones
- **WHEN** the section is shown at 390×844
- **THEN** the Copy button is visible, at least 44px high, and doesn't cause horizontal scroll at 320px wide

### Requirement: Profile links
After the address the section SHALL show ghost buttons `LinkedIn` (`https://www.linkedin.com/in/robert-efros-67ab95217`) and `GitHub` (`https://github.com/RefrosJob`), and no Résumé button until the PDF exists.

#### Scenario: Profile links
- **WHEN** the links after the address are read
- **THEN** they are exactly LinkedIn and GitHub with those hrefs, and nothing in the section links to `resume.pdf`

#### Scenario: Accessibility of Contact
- **WHEN** an axe scan runs on Contact at both viewports
- **THEN** it reports no `serious` or `critical` violation
