# lighthouse-gate Specification

## Purpose
The Lighthouse score bar for the production build, as a gate that runs locally and on pull requests.

## Requirements

### Requirement: Lighthouse bar
On the production build, mobile Lighthouse (median of 3 runs per category) SHALL score at least Performance 90, Accessibility 95, Best Practices 95 and SEO 90. A lower median SHALL fail the gate.

#### Scenario: Median per category
- **WHEN** `medianScores` gets three runs with Performance 0.88, 0.93 and 0.91
- **THEN** the median Performance is 0.91

#### Scenario: Below a threshold fails
- **WHEN** `checkThresholds` gets medians Performance 0.89, Accessibility 1, Best Practices 1, SEO 1
- **THEN** it fails and names Performance with its score and threshold

#### Scenario: At the thresholds passes
- **WHEN** `checkThresholds` gets medians 0.90, 0.95, 0.95 and 0.90
- **THEN** it passes

#### Scenario: Gate on the real build
- **WHEN** `npm run test:lighthouse` runs
- **THEN** it builds the site, starts its own preview on the configured port, prints the four medians, and exits 0 only if each meets its threshold

#### Scenario: Busy port fails
- **WHEN** `npm run test:lighthouse` runs while another server listens on the configured port
- **THEN** it exits non-zero with a message naming the port, without measuring anything

### Requirement: Gate in CI and in the gate list
CI SHALL run the Lighthouse gate on pull requests, and `AGENTS.md` SHALL list `npm run test:lighthouse` among the gates.

#### Scenario: Wired in
- **WHEN** `ci.yml` and `AGENTS.md` are read
- **THEN** `ci.yml` runs `npm run test:lighthouse` for `pull_request` events after the browser tests, and AGENTS.md's gate list contains `npm run test:lighthouse`
