# Portfolio and Claude Resume artifact

I need to update and modernise my github-pages portfolio page with latest information and a better design. Based on that work, I also need a new resume to submit to the companies looking to hire. The idea is to go in three stages: 1. Recreate current state of the portfolio page in a design artifact 1-to-1. 2. Settle on a new modernized design, a lot more different from current one, as well as on updates to the information contained within it. 3. Create a resume based off of the page information updates. 

Information before being hired on my latest place is accurate within my older resume: file:///C:/Users/lovec/Downloads/CVKeskus_Robert_Efros_3078860.pdf

Information about the current workplace I'm being laid off from due to budget constraints is available,  and can be inferred from the recommendation letter by the CTO who posed as my Technical and direct lead, Martin Bullmann: file:///C:/Users/lovec/Downloads/Reference%20-%20Robert%20Efros.pdf

Some other bits of the information can bee taken from public information posted on my linkedIn page, pdf version of which is here: file:///C:/Users/lovec/Downloads/Profile.pdf 

 Current portfolio repository: https://github.com/RefrosJob/portfolio

## Intended outcome

Modernized Portfolio page with relevant information.
Presentable Resume artifact.

## Development

The site is a static page built with Vite and vanilla TypeScript, served under
`/portfolio/`.

Requirements: Node 24 (see `.nvmrc`) and npm. With nvm:

```sh
source ~/.nvm/nvm.sh && nvm use
npm ci
npx playwright install chromium   # once, for the browser tests
```

Scripts:

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot reload |
| `npm run build` | Production build to `dist/` (asset URLs under `/portfolio/`) |
| `npm run preview` | Serves `dist/` at `http://localhost:4173/portfolio/` (another port with `PW_PORT`, which `test:e2e` also follows; parallel runs need separate worktrees and a distinct `PW_PORT` each; see AGENTS.md) |
| `npm run check` | Gate: Biome lint and format check, then the TypeScript type checks (`tsc --noEmit` on `tsconfig.json` and `tsconfig.node.json`) |
| `npm test` | Gate: Vitest unit tests (`tests/unit/`, including checks on the CI workflow) |
| `npm run test:e2e` | Gate: builds, serves the build and runs the Playwright tests (`tests/e2e/`) at desktop 1440×900 and phone 390×844, each with an axe scan that fails on serious or critical findings |

`npm run build` is a gate too. CI (`.github/workflows/ci.yml`) runs `check`,
`test` and `test:e2e` (which builds) on pull requests to `main` (and `dev`
while it exists) and on pushes to `main`; changes that touch only Markdown,
`openspec/`, `.claude/` or `.agents/` skip it. CI never deploys.

## Deploy

`.github/workflows/deploy.yml` publishes the site to GitHub Pages
(`https://refrosjob.github.io/portfolio/`). It runs when CI completes
successfully for a push to `main` in this repository, and builds and deploys
exactly the commit CI tested (`npm ci`, `npm run build`, then `dist/` through
the Pages actions to the `github-pages` environment). It can also be started by
hand (`workflow_dispatch`). CI runs for pull requests, including a fork's
branch named `main`, never deploy, and pushes that touch only docs skip CI and
so don't redeploy.

Deploys are switched off until launch: the job runs only while the repository
variable `SITE_LIVE` is `true` (Settings → Secrets and variables → Actions →
Variables). Until then the old site stays live. Setting it is the launch step
(SITE-024, part 4); after that, every green push to `main` goes live.

## Fonts

The page uses four typefaces, all under the
[SIL Open Font License 1.1](https://openfontlicense.org): Inter, Space Grotesk,
JetBrains Mono and Pixelify Sans. They come from the exact-pinned
[Fontsource](https://fontsource.org) packages (`@fontsource/*`) and are served
from the site itself as woff2 files (Latin and Latin Extended only); the page
makes no request to Google Fonts or any other font host.
