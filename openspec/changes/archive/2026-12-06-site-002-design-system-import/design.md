# Design

## Context

The design system's source is `Design/system/project/` in the vault: `tokens.json` (v1 and v0 tokens, themes `dark` and `print`) and `components/bundle.css` (267 KB: v0 legacy layer first, then the v1 layer after the banner comment `v1 · Hex — the new look (SITE, RESUME). Wrap a page in .hx-root.`; it starts with an `@import` of Google Fonts). The approved SITE design compiled the dark tokens into the `:root` block of `Features/SITE/artifacts/project/site.css` (62 properties), which is the reference for this change. The hexbot sprites are `data:` URIs inside the v1 layer, so no separate image files are needed for them.

## Goals / Non-Goals

**Goals:**
- One source (the vendored DS files) for all visual values; generated CSS, never hand-edited.
- A re-sync path for later DS versions that a reviewer can diff.

**Non-Goals:**
- No restyling or new tokens. No page-level layout CSS (later tasks add `src/styles/page.css` with the design's page rules).
- No print theme output.

## Decisions

- **Vendor, don't link.** `design-system/tokens.json` and `design-system/bundle.css` are byte-for-byte copies of the vault files, committed. `design-system/SOURCE.md` records the vault path, the DS artifact version current at sync time (from the design-system artifact or `Design/README.md`; the approved SITE design used `1796498414-4a85`, and later versions add parts such as rev 7's modal, unused until their task) and the sync date. `scripts/sync-design-system.ts <vault-project-dir>` copies the two files and rewrites the date (run by hand when the design role ships a new DS version; never in CI, because CI has no vault). Alternative (read the vault at build time) rejected: CI can't see the vault.
- **Generate at build time, git-ignore the output.** `scripts/design-system/generate.ts` writes `src/styles/generated/tokens.css` and `src/styles/generated/hx.css`; npm `ds` runs it (`node scripts/design-system/generate.ts`, Node 24 type stripping), and `predev` / `prebuild` call `npm run ds`. Alternative (commit generated files) rejected: two copies that can drift.
- **Token compiler** (`compile-tokens.ts`, pure function `compileTokens(tokens): string`): walks `color.tokens` (dark values; a value is either a plain string (theme-independent) or a `{dark, print}` pair, and a reference `{other}` is emitted as `var(--other)`, the way the design did for `--accent` and `--accent-soft`), `spacing`, `radius`, `shadow`, `breakpoint`, `hex`, `duration`, `easing`, `glow`, and `type.families` (`sans`, `display`, `mono`, `pixel` → `--font-*`). It skips names starting with `legacy-`, the families `outfit` and `roboto`, and every `print` value. Output: one `:root { … }` block, one property per line, grouped as in `tokens.json` (order is not significant to the tests). If a token shape it doesn't know appears, it throws (a new DS version must be looked at, not silently dropped).
- **Component layer** (`extract-hx-layer.ts`, pure function `extractHxLayer(css): string`): keeps everything from the start of the `v1 · Hex` banner comment to the end of the file, and then drops any remaining `@import` statement. It throws if the banner is missing, if the result still contains `.lg-`, or if it lacks `.hx-root` (fail loudly on a DS restructure).
- **Loading:** `src/styles/index.css` imports `generated/tokens.css` then `generated/hx.css`; `src/main.ts` imports `./styles/index.css`, so Vite bundles one hashed stylesheet. `index.html` gets `<html lang="en" data-theme="dark">` and `<body class="hx-root">`. Using the body as the `.hx-root` wrapper matches the design (which wraps the whole page in `.hx-root`) and lets the sticky nav (SITE-005) stick to the viewport.
- **Tests:** a fixture `tests/unit/fixtures/design-root.css` holds the design's `:root` block, copied from `Features/SITE/artifacts/project/site.css`, with a header comment naming the source and design rev 6. The unit test parses both blocks into name→value maps and asserts equality, plus the exclusion and extraction scenarios. The e2e spec checks the computed root values and that every request goes to the site's own origin.

## Risks / Trade-offs

- [A later DS version moves the banner or changes the token file's shape] → both functions throw with a clear message; re-sync is a deliberate task.
- [The vault DS has moved past the version the approved design used (`1796498414-4a85`)] → the golden test against the approved design's `:root` block catches any value change; if it fails at sync time, stop and report to spec (the design must be re-approved first).
- [Until SITE-003 lands, text renders in system fonts] → expected; nothing ships before the deploy task.
- [The v1 layer still includes print-theme helpers (resume)] → harmless and small; left in, so the extraction stays a single cut.
