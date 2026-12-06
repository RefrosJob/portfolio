# Design

## Context

SITE-002's `compileTokens(tokens)` walks `color.tokens` (values are plain strings or `{ dark, print }`) and the other token groups, and emits the dark values; a golden test pins its 62 properties. The RESUME design's `resume.css` `:root` (50 properties) was compiled from DS `1796503143-67cf`; the vendored DS has since gained 11 theme-independent `gd-*` colours and `type.families.pixel`.

## Decisions

- **Same compiler, theme argument:** for `'print'`, a `{ dark, print }` value takes `print`; plain strings are emitted as for the site. So both outputs share property names, and a page can't miss a token by theme.
- **Golden fixture:** `resume.css`'s 50 properties plus the 12 newer theme-independent ones (values copied from `tokens.json`), with a comment saying which is which.
- **Output:** the generator writes `tokens-print.css` next to the site's generated files; the same `prebuild` step runs it.

## Risks / Trade-offs

- [The DS changes again] → the golden test fails, as SITE-002's does; regenerate the fixture from the DS at sync.
