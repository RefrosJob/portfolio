# Spec Delta

## ADDED Requirements

### Requirement: Print-theme tokens for the résumé
The token compiler SHALL also produce the print theme's custom properties in a separate generated file used only by the résumé print page. Like the site's output, it SHALL contain every theme-independent token (including the Gamedev `gd-*` colours and `--font-pixel`), so it has the same 62 property names as the site's tokens, with print values where the theme sets them. The site's compiled tokens SHALL stay free of print values.

#### Scenario: Print tokens match the design
- **WHEN** `compileTokens(tokens, 'print')` runs on the vendored `tokens.json`
- **THEN** its `:root` has 62 properties: the 50 of the RESUME design's `resume.css` `:root` block with exactly its values (e.g. `--bg: #ffffff`, `--accent-amber: #b25e00`), plus the 12 theme-independent properties that DS version added since (11 `--gd-*` colours and `--font-pixel`), with their `tokens.json` values (golden fixture)

#### Scenario: Same names as the site
- **WHEN** the property names of the print output and the site output are compared
- **THEN** they are the same set

#### Scenario: Site tokens unchanged
- **WHEN** `compileTokens(tokens)` runs as before
- **THEN** its output equals the SITE golden fixture, with no print value
