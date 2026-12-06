# Design

## Context

RESUME-001 builds the public print page into `build/resume/` (relative `base`, self-hosted fonts, `@page { size: A4; margin: 0 }`). Playwright's Chromium is a dev dependency (SITE-001). The deploy builds with `npm ci && npm run build` and no browser (SITE-016).

## Decisions

- **Print:** `scripts/resume/pdf.ts` starts its own `vite preview -c vite.resume.config.ts` on `RESUME_PORT` (`strictPort`, fails naming the port if busy; never `file://`, where Chromium blocks Vite's `crossorigin` CSS and module), opens it, waits for `document.fonts.ready`, measures the sheet (`scrollHeight` ≤ 1123), then calls `page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })`. `pdf-lib` sets the title and author (Chromium sets neither reliably), checks the page count, and the file is written only when every check passes.
- **Committed output:** the PDF is committed in `public/` so deploys need no browser. Alternative: generate it in the deploy job. Rejected: Chromium would have to be installed in the deploy job, for a file that changes rarely. Staleness is caught by `resume-current.spec.ts`, which runs in CI's e2e step: it extracts the PDF text with `pdfjs-dist` in Node and compares it with the print page's `innerText` (from the RESUME-001 preview), both with all whitespace removed, since pdfjs splits text into runs whose joins add or drop spaces.
- **Checks** in a pure module `scripts/resume/pdf-checks.ts` (`pageInfo`, `fontsEmbedded`, `linkTargets`, `textInOrder`, `noPhone`; the apply build of RESUME-003 skips `noPhone`), used by both `resume:pdf` and `tests/unit/resume-pdf.test.ts`. The unit test reads the committed PDF, so it needs no browser.
- **Overflow hook:** `RESUME_TEST_OVERFLOW=1` makes the print step append paragraphs before measuring, so the failure path is testable without editing content. It is checked by hand in the task (results in the implementation report), not in CI.
- **Reproducibility:** Chromium embeds a creation date, so bytes differ between runs; only text, links, metadata and page count are compared.

## Risks / Trade-offs

- [Someone changes a site fact and forgets the PDF] → the staleness test fails in CI with the command to run.
- [Font rendering in the PDF differs slightly from the frame] → accepted by the epic (Acceptance 1).
