import { expect, test } from '@playwright/test';
import { expectInViewBelowNav, SECTIONS } from '../e2e/support/page-shell';

// Live smoke test (SITE-024 part 4): `npm run test:live`, by hand after a deploy
// (docs/launch.md). Runs only in the PW_LIVE-gated `live` project against
// https://refrosjob.github.io/portfolio/, never in test:e2e or CI.

const SITE_HOST = 'refrosjob.github.io';

test('Live smoke', async ({ page, request, baseURL }) => {
  const thirdParty: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.protocol === 'data:' || url.protocol === 'blob:') return;
    if (url.hostname !== SITE_HOST) thirdParty.push(req.url());
  });

  const response = await page.goto('');
  expect(response?.status(), 'page status').toBe(200);
  await expect(page.locator('h1')).toHaveText('Robert Efros');

  // The Open Graph image and the icons answer 200.
  const assets = await page.evaluate(() =>
    [
      document.querySelector('meta[property="og:image"]')?.getAttribute('content'),
      document.querySelector('meta[name="twitter:image"]')?.getAttribute('content'),
      document.querySelector('link[rel="icon"]')?.getAttribute('href'),
      document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href'),
    ].map((u) => (u ? new URL(u, document.baseURI).href : '')),
  );
  for (const url of assets) {
    expect(url, 'meta image or icon present').not.toBe('');
    expect(url.startsWith(baseURL ?? ''), `${url} is on the site`).toBe(true);
    expect((await request.get(url)).status(), url).toBe(200);
  }

  // Each nav link reaches its section, heading below the sticky bar.
  for (const s of SECTIONS) {
    await page.locator('nav.hx-nav .hx-nav__links').getByRole('link', { name: s.nav }).click();
    await expect(page).toHaveURL(new RegExp(`#${s.id}$`));
    await expectInViewBelowNav(page, `#${s.titleId}`);
  }

  expect(thirdParty, 'no request to a third-party host').toEqual([]);
});
