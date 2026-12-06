import type { APIResponse, Page } from '@playwright/test';
import { expect, test } from './support/fixtures';

// Runs in both Playwright projects: desktop (1440×900) and phone (390×844).

const SITE = 'https://refrosjob.github.io/portfolio/';
const DESCRIPTION =
  "I turn detailed designs into fast, polished interfaces and build the services behind them, and I'm always open to new stacks and new kinds of products. Five years on betting products for US clients at Coolbet; most recently, org-structure tools at Yester.";
const TITLE = 'Robert Efros · Full-stack engineer';
const IMAGE = `${SITE}og-image.png`;

const OPEN_GRAPH: Record<string, string> = {
  'og:type': 'website',
  'og:site_name': 'Robert Efros',
  'og:title': TITLE,
  'og:description': DESCRIPTION,
  'og:url': SITE,
  'og:image': IMAGE,
  'og:image:width': '1200',
  'og:image:height': '630',
  'og:image:alt':
    'Robert Efros · Full-stack engineer, frontend-leaning · specialising in React, TypeScript and Node',
};

/** Every `content` value of the `<meta>` tags whose `attr` equals `key`. */
function metaContents(page: Page, attr: 'name' | 'property', key: string) {
  return page
    .locator(`head meta[${attr}="${key}"]`)
    .evaluateAll((els) => els.map((el) => el.getAttribute('content')));
}

/** Width and height from a PNG's IHDR chunk (big-endian, bytes 16 and 20). */
async function pngSize(res: APIResponse) {
  const bytes = await res.body();
  expect(bytes.subarray(1, 4).toString('ascii'), 'PNG signature').toBe('PNG');
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

test('Description and canonical present', async ({ page }) => {
  await page.goto('');
  expect(await metaContents(page, 'name', 'description')).toEqual([DESCRIPTION]);
  const canonical = page.locator('head link[rel="canonical"]');
  await expect(canonical).toHaveCount(1);
  await expect(canonical).toHaveAttribute('href', SITE);
});

test('Open Graph tags present', async ({ page }) => {
  await page.goto('');
  for (const [property, content] of Object.entries(OPEN_GRAPH)) {
    expect(await metaContents(page, 'property', property), property).toEqual([content]);
  }
  for (const property of ['og:url', 'og:image']) {
    const [value] = await metaContents(page, 'property', property);
    expect(new URL(value ?? '').protocol, property).toBe('https:');
  }
});

test('Twitter tags mirror Open Graph', async ({ page }) => {
  await page.goto('');
  expect(await metaContents(page, 'name', 'twitter:card')).toEqual(['summary_large_image']);
  for (const field of ['title', 'description', 'image']) {
    const [og] = await metaContents(page, 'property', `og:${field}`);
    expect(await metaContents(page, 'name', `twitter:${field}`), `twitter:${field}`).toEqual([og]);
  }
});

test('Image reachable with the right size', async ({ request }) => {
  const res = await request.get('og-image.png');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toMatch(/^image\/png\b/);
  expect(await pngSize(res)).toEqual({ width: 1200, height: 630 });
});

test('Icons linked and served', async ({ page, request, problems }) => {
  const requested: string[] = [];
  page.on('request', (req) => requested.push(req.url()));

  await page.goto('');
  await page.waitForLoadState('networkidle');

  const icon = page.locator('head link[rel="icon"]');
  await expect(icon).toHaveCount(1);
  await expect(icon).toHaveAttribute('type', 'image/svg+xml');
  await expect(icon).toHaveAttribute('href', '/portfolio/favicon.svg');
  const touch = page.locator('head link[rel="apple-touch-icon"]');
  await expect(touch).toHaveCount(1);
  await expect(touch).toHaveAttribute('href', '/portfolio/apple-touch-icon.png');

  const svg = await request.get('favicon.svg');
  expect(svg.status()).toBe(200);
  expect(svg.headers()['content-type']).toMatch(/^image\/svg\+xml\b/);

  const png = await request.get('apple-touch-icon.png');
  expect(png.status()).toBe(200);
  expect(png.headers()['content-type']).toMatch(/^image\/png\b/);
  expect(await pngSize(png)).toEqual({ width: 180, height: 180 });

  expect(requested.filter((url) => /favicon\.ico\b/.test(url))).toEqual([]);
  expect(problems.consoleErrors).toEqual([]);
  expect(problems.failedRequests).toEqual([]);
});
