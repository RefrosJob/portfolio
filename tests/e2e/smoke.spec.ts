import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';

// Runs in both Playwright projects: desktop (1440×900) and phone (390×844).

test('Built page loads under /portfolio/', async ({ page }) => {
  const assetResponses: { url: string; status: number }[] = [];
  page.on('response', (res) => {
    const type = res.request().resourceType();
    if (type === 'script' || type === 'stylesheet') {
      assetResponses.push({ url: res.url(), status: res.status() });
    }
  });

  const response = await page.goto('');
  expect(response?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe('/portfolio/');
  await page.waitForLoadState('networkidle');

  // Every script and stylesheet the page references, as written in the document.
  const referenced = await page.evaluate(() => [
    ...Array.from(document.querySelectorAll<HTMLScriptElement>('script[src]'), (s) => s.src),
    ...Array.from(
      document.querySelectorAll<HTMLLinkElement>(
        'link[rel="stylesheet"], link[rel="modulepreload"]',
      ),
      (l) => l.href,
    ),
  ]);
  expect(referenced.length).toBeGreaterThan(0);

  for (const url of referenced) {
    expect(new URL(url).pathname, `${url} is under /portfolio/`).toMatch(/^\/portfolio\//);
    const loaded = assetResponses.find((r) => r.url === url);
    expect(loaded, `${url} was requested`).toBeDefined();
    expect(loaded?.status, `${url} status`).toBe(200);
  }
  for (const { url, status } of assetResponses) {
    expect(new URL(url).pathname, `${url} is under /portfolio/`).toMatch(/^\/portfolio\//);
    expect(status, `${url} status`).toBe(200);
  }
});

test('Document basics', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    'content',
    /width=device-width/,
  );
  await expect(page).toHaveTitle('Robert Efros · Full-stack engineer');
});

test('No console errors', async ({ page, problems }) => {
  await page.goto('');
  await page.waitForLoadState('networkidle');
  expect(problems.consoleErrors, 'console errors').toEqual([]);
  expect(problems.failedRequests, 'failed requests').toEqual([]);
});

test('Axe scan on both viewports', async ({ page }) => {
  await page.goto('');
  await page.waitForLoadState('networkidle');
  await expectNoSeriousA11yViolations(page);
});
