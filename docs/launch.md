# Launch checklist

The new site replaces the old one at `https://refrosjob.github.io/portfolio/`
(the URL on LinkedIn) only when every section is done and the page passes its
checks. Every step below is done by hand, by the repository owner: the
repository variable, the deploy and the Pages settings are the owner's, never an
agent's.

## Launch, in order

1. **Confirm the integration state.**
   - `legacy` holds the old code (the Preact site): `git ls-remote origin legacy`
     shows the branch.
   - `main` holds the new history: through the branch switch (`main` reset to
     the new history, the integration branch), or through the release pull
     request `dev → main`, whichever was chosen. `git log origin/main --oneline -5`
     shows the new site's commits, and CI on `main` is green.
2. **Run the readiness check** on an up-to-date checkout of `main`:

   ```sh
   source ~/.nvm/nvm.sh && nvm use
   npm ci
   npm run launch:check
   ```

   It builds the site, runs the browser suite (`test:e2e`), the Lighthouse gate
   (`test:lighthouse`) and the private-assets guard on `dist/`, checks that
   `dist/` has `index.html`, `og-image.png`, `favicon.svg` and
   `apple-touch-icon.png`, and that every local file `dist/index.html` links to
   exists. Don't go on unless it ends with "Launch check passed".
3. **Set the repository variable `SITE_LIVE` to `true`**: Settings → Secrets and
   variables → Actions → Variables → `SITE_LIVE` = `true` (create it if it
   isn't there).
4. **Run the deploy**: Actions → Deploy → Run workflow, branch `main`. Wait for
   the run to finish green.
5. **Check the live site**, after the run has finished:

   ```sh
   npm run test:live
   ```

   GitHub Pages caches for a few minutes: if it fails, wait 5 minutes and run
   it once more before the failure counts. A second failure means rollback
   (below).
6. **Refresh the LinkedIn preview**: open LinkedIn's Post Inspector
   (`https://www.linkedin.com/post-inspector/`), enter
   `https://refrosjob.github.io/portfolio/` and inspect it, so LinkedIn fetches
   the new title, description and Open Graph image.

From then on, every green push to `main` deploys by itself.

## Rollback

The old site is still in the `gh-pages` branch, which Pages served it from
until launch. To bring it back:

1. **Set `SITE_LIVE` to `false`** (Settings → Secrets and variables → Actions →
   Variables), so no further push to `main` deploys.
2. **Switch Pages back to the branch**: Settings → Pages → Build and deployment →
   Source: *Deploy from a branch*, branch `gh-pages`, folder `/ (root)`. Or from
   a terminal:

   ```sh
   gh api -X PUT repos/RefrosJob/portfolio/pages -f build_type=legacy -f "source[branch]=gh-pages" -f "source[path]=/"
   ```

3. **Wait for the Pages build** (Actions → "pages build and deployment") to
   finish, then open `https://refrosjob.github.io/portfolio/` and check that the
   old site is back.

**Never delete the `gh-pages` branch**: it is the only copy of the old site
that Pages can serve, and the rollback depends on it.

### Returning to the new site

Settings → Pages → Build and deployment → Source: *GitHub Actions*; set
`SITE_LIVE` to `true`; run the deploy (Actions → Deploy → Run workflow on
`main`); then step 5 and 6 above.
