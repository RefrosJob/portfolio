import type { Page } from '@playwright/test';
import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';

// Runs in both Playwright projects: desktop (1440×900) and phone (390×844).

/** One face of each family, in a weight the design uses. */
const FACES = [
  '600 72px "Space Grotesk"',
  '400 16px "Inter"',
  '500 13px "JetBrains Mono"',
  '500 16px "Pixelify Sans"',
];

/** Loads each face through the FontFace API; returns the status of every matching face. */
function loadFaces(page: Page) {
  return page.evaluate(
    (faces) =>
      Promise.all(
        faces.map(async (font) => ({
          font,
          statuses: (await document.fonts.load(font)).map((face) => face.status),
        })),
      ),
    FACES,
  );
}

test('Every font request is same-origin', async ({ page, baseURL, problems }) => {
  const site = new URL(baseURL ?? '');
  const fontRequests: string[] = [];
  const allRequests: string[] = [];
  page.on('request', (req) => {
    allRequests.push(req.url());
    if (req.resourceType() === 'font') fontRequests.push(req.url());
  });

  await page.goto('');
  await loadFaces(page);
  await page.waitForLoadState('networkidle');

  // At least one file per family was fetched.
  expect(fontRequests.length).toBeGreaterThanOrEqual(FACES.length);
  for (const url of fontRequests) {
    const { origin, pathname } = new URL(url);
    expect(origin, `${url} origin`).toBe(site.origin);
    expect(pathname, `${url} path`).toMatch(/^\/portfolio\/assets\/[\w-]+\.woff2$/);
  }
  expect(allRequests.filter((url) => /fonts\.(googleapis|gstatic)\.com/.test(url))).toEqual([]);
  expect(problems.failedRequests, 'failed requests').toEqual([]);
});

test('The four families are usable', async ({ page }) => {
  await page.goto('');
  // `document.fonts.check()` also returns true when no matching face exists, so load() it is.
  const results = await loadFaces(page);
  for (const { font, statuses } of results) {
    expect(statuses, `${font} faces`).toContain('loaded');
  }
  await expectNoSeriousA11yViolations(page);
});
