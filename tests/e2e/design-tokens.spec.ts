import { expect, test } from './support/fixtures';

// Runs in both Playwright projects: desktop (1440×900) and phone (390×844).

test('Page root uses the dark ground', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('body')).toHaveClass(/\bhx-root\b/);

  const ground = await page.evaluate(() => ({
    bg: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
    accent: getComputedStyle(document.documentElement).getPropertyValue('--accent-amber').trim(),
    body: getComputedStyle(document.body).backgroundColor,
  }));
  expect(ground.bg).toBe('#0b0d12');
  expect(ground.accent).toBe('#ffb02e');
  expect(ground.body).toBe('rgb(11, 13, 18)');
});

test('Built CSS makes no remote request', async ({ page, baseURL }) => {
  const siteOrigin = new URL(baseURL ?? '').origin;
  const requested: string[] = [];
  page.on('request', (req) => requested.push(req.url()));

  await page.goto('');
  await page.waitForLoadState('networkidle');

  expect(requested.length).toBeGreaterThan(0);
  const remote = requested.filter((url) => {
    const { protocol, origin } = new URL(url);
    // data: URIs (the hexbot sprites inside the hx layer) never leave the page.
    return protocol !== 'data:' && origin !== siteOrigin;
  });
  expect(remote, 'requests to another origin').toEqual([]);
  expect(requested.some((url) => /fonts\.(googleapis|gstatic)\.com/.test(url))).toBe(false);
});
