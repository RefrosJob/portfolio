# Design

## Context

SITE-007 omitted the landing's Résumé button from the markup and SITE-011 the Contact one, each with a scenario asserting no link to `resume.pdf`. RESUME-002 commits `public/resume.pdf`, served at `/portfolio/resume.pdf`.

## Decisions

- **Markup** from the frames: `<a class="hx-btn hx-btn--ghost" href="resume.pdf">Résumé (PDF)</a>`, relative so the `/portfolio/` base applies. Same tab, no `download`, as designed.
- **Tests:** update the SITE-007 and SITE-011 scenarios as in this delta, and their copy fixtures; SITE-012's email-fallback triggers are unaffected (the button isn't a trigger). SITE-015's touch-target and keyboard checks cover the new buttons automatically.

- **Archive order:** this change MODIFIES the `landing` and `contact` specs that SITE-007 and SITE-011 create, so it can be archived only after them. Its dependencies ensure that; `openspec validate` notes it until then.

## Risks / Trade-offs

- [The landing's action row wraps differently with four buttons at 390px] → the frame (Mobile) shows four; the SITE-015 no-horizontal-scroll check catches overflow.
