# Spec Delta

## ADDED Requirements

### Requirement: Configurable preview port
The preview server and the browser tests SHALL use the port given in the environment variable `PW_PORT`, and port `4173` when it is unset. Both SHALL read it from one helper so they can't disagree. The preview SHALL keep failing on a busy port rather than moving to another one.

#### Scenario: Default port
- **WHEN** the shared helper runs with `PW_PORT` unset
- **THEN** it returns 4173, and the base URL is `http://localhost:4173/portfolio/`

#### Scenario: Chosen port
- **WHEN** the shared helper runs with `PW_PORT=4999`
- **THEN** it returns 4999, and the base URL is `http://localhost:4999/portfolio/`

#### Scenario: Invalid port
- **WHEN** `PW_PORT` is `abc` or `70000`
- **THEN** the helper throws an error naming `PW_PORT` and the value

#### Scenario: Two runs at once
- **WHEN** `PW_PORT=4174 npm run test:e2e` and `PW_PORT=4175 npm run test:e2e` run at the same time on one machine
- **THEN** both pass
