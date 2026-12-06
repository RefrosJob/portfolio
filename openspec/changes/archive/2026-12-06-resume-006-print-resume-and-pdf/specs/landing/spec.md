# Spec Delta

## MODIFIED Requirements

### Requirement: Calls to action
The landing SHALL offer `Email me` (primary button, `mailto:` the public address), `Résumé (PDF)` (ghost button, `resume.pdf`), `LinkedIn` (`https://www.linkedin.com/in/robert-efros-67ab95217`) and `GitHub` (`https://github.com/RefrosJob`) as ghost buttons, opening in the same tab.

#### Scenario: CTA targets
- **WHEN** the landing's CTAs are read
- **THEN** there are exactly four, in that order, with those labels and hrefs, and none has `target="_blank"`

#### Scenario: Résumé opens the PDF
- **WHEN** the landing's `Résumé (PDF)` button's resolved `href` is requested (`request.get`, not a navigation, which downloads in headless Chromium)
- **THEN** the URL is `/portfolio/resume.pdf` and the response is 200 with content type `application/pdf`
