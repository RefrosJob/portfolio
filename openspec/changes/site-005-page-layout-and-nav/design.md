# Design

## Context

The approved design builds the page from DS v1 classes (see `Features/SITE/artifacts/project/Nav.dc.html` and each section's `*.dc.html`). On the canvas the nav sits in a sticky wrapper (`.s-nav-wrap`) and links use a prototype-only scroll handler; neither is copied: on the real page `.hx-nav` is sticky itself and links are native anchors (design note 2026-12-05). The DS already provides: `.hx-root :focus-visible` (2px accent outline, 3px offset), `.hx-section` (padding and `scroll-margin-top: 64px`), `.hx-container`, `.hx-section-header`, `.hx-nav*` (links hidden at ≤ 720px), `.hx-footer` (stacks at ≤ 720px).

## Goals / Non-Goals

**Goals:** a skeleton that later section tasks fill without changing ids, headings or anchors; links that work with and without JavaScript.

**Non-Goals:** section bodies; the phone menu; reveals; a current-section indicator.

## Decisions

- **Markup** (static, in `index.html`; no runtime templating, no web components):
  ```html
  <body class="hx-root">
    <nav class="hx-nav" aria-label="Sections">
      <a class="hx-nav__brand" href="#top"><span class="hx-nav__mark"></span>robert.efros</a>
      <ul class="hx-nav__links"> six <li><a href="#about">About</a></li> … </ul>
    </nav>
    <main>
      <section class="s-landing" id="top" aria-labelledby="landing-name">
        <div class="hx-container"><h1 class="s-landing__name" id="landing-name">Robert Efros</h1></div>
      </section>
      <section class="hx-section" id="about" aria-labelledby="about-title">
        <div class="hx-container">
          <div class="hx-section-header"><span class="hx-label">01 // About</span><h2 id="about-title">…</h2></div>
        </div>
      </section>
      … experience (exp-title), projects (proj-title), agentic-ai (ai-title), gamedev (gd-title), contact (contact-title)
    </main>
  </body>
  ```
  The `h2` ids are the design's (`about-title`, `exp-title`, `proj-title`, `ai-title`, `gd-title`, `contact-title`). The footer (`<footer class="hx-footer">` with `<span class="hx-label">` and `<a class="hx-label" href="#top">`) sits inside the Contact section's container, as in the design; its inline styles on the canvas (`margin-top: var(--space-24)`, link colour `var(--ink-faint)`, no underline) move to `page.css` as a class. The nav is a direct child of `<body>`, not inside a `<header>`: a sticky element only sticks within its parent's box, and a 64px header would let it scroll away.
- **Gamedev for now** uses `hx-section` like the others; the Gamedev task replaces its wrapper with the design's `s-gamedev` / `hx-zone-godot` structure and keeps the id, the `h2` id and a 64px scroll margin.
- **`src/styles/page.css`**: only what the shell needs, every value a token:
  - `@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }`
  - `.s-landing { scroll-margin-top: 64px; }` so `#top` scrolls to 0 under the in-flow sticky nav, plus the landing's name style from the design's `site.css` (`.s-landing__name`, with the 44/48px size at ≤ 720px from the DS `display-xl` note).
  - the footer class above.
  The design's other `s-*` page rules are added by the section tasks that use them.
- **No JavaScript** in this change. Native anchors update the hash and move the sequential focus starting point to the target.
- **Tests:** `page-shell.spec.ts` covers structure, nav, footer, focus, responsive and axe; `in-page-links.spec.ts` covers the link scenarios. "In view below the bar" means: wait until scrolling settles (poll `scrollY` until it stops changing), then `h2.getBoundingClientRect().top >= 64` and `bottom <= innerHeight`. JavaScript-off uses a browser context with `javaScriptEnabled: false`. Reduced motion uses `page.emulateMedia({ reducedMotion })`. Widths: `setViewportSize` at the six widths.

## Risks / Trade-offs

- [With empty sections the page is short, so a late section can't scroll to the very top] → the tests check "in view, below the bar", not "at the top".
- [The phone has no way to jump between sections until SITE-006] → expected; nothing ships before the deploy task.
- [Section tasks could break anchors] → the shell's e2e specs stay in the suite and run on every later change.
