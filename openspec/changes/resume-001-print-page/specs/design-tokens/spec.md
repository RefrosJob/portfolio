# Spec Delta

## ADDED Requirements

### Requirement: Print-theme tokens for the résumé
The token compiler SHALL also produce the print theme's custom properties in a separate generated file used only by the résumé print page. The site's compiled tokens SHALL stay free of print values.

#### Scenario: Print tokens match the design
- **WHEN** `compileTokens(tokens, 'print')` runs on the vendored `tokens.json`
- **THEN** its `:root` properties equal those of the RESUME design's `resume.css` `:root` block (golden fixture), e.g. `--bg: #ffffff` and `--accent-amber: #b25e00`

#### Scenario: Site tokens unchanged
- **WHEN** `compileTokens(tokens)` runs as before
- **THEN** its output equals the SITE golden fixture, with no print value
