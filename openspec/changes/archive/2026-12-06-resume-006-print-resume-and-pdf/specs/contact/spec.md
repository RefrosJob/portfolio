# Spec Delta

## MODIFIED Requirements

### Requirement: Profile links
After the address the section SHALL show ghost buttons `LinkedIn` (`https://www.linkedin.com/in/robert-efros-67ab95217`), `GitHub` (`https://github.com/RefrosJob`) and `Résumé (PDF)` (`resume.pdf`).

#### Scenario: Profile links
- **WHEN** the links after the address are read
- **THEN** they are exactly LinkedIn, GitHub and Résumé (PDF), in that order, with those hrefs

#### Scenario: Accessibility of Contact
- **WHEN** an axe scan runs on Contact at both viewports
- **THEN** it reports no `serious` or `critical` violation
