import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { resumeBaseUrl } from '../../scripts/preview-port.ts';
import { duplicatedSentences } from '../../scripts/resume/single-source.ts';
import { RESUME_HEADINGS, RESUME_MAIN_COPY } from './fixtures/copy/resume-main';
import { expect, test } from './support/fixtures';

// The résumé print page (RESUME-006 part 2), opened from its own preview
// (`vite preview -c vite.resume.config.ts`, RESUME_PORT, else PW_PORT + 7).
// The page is a fixed A4 sheet, not a responsive page: it runs on desktop only.

const RESUME_URL = resumeBaseUrl();
const SHEET = { width: 794, height: 1123, margin: 40 };

test.skip(() => test.info().project.name !== 'desktop', 'the print page is a fixed A4 sheet');

async function openResume(page: Page): Promise<void> {
  await page.goto(RESUME_URL);
  await page.evaluate(() => document.fonts.ready);
}

test('Copy matches the design', async ({ page, problems }) => {
  await openResume(page);
  const parts = await page.locator('.s-sheet').evaluate((sheet) => {
    const copy = sheet.cloneNode(true) as Element;
    for (const br of copy.querySelectorAll('br')) br.replaceWith(' ');
    return Array.from(copy.children, (c) => (c.textContent ?? '').replace(/\s+/g, ' ').trim());
  });
  expect(parts).toEqual([...RESUME_MAIN_COPY]);
  expect(await page.locator('.s-sheet h2.hx-cv__h').allTextContents()).toEqual([
    ...RESUME_HEADINGS,
  ]);
  expect(problems.consoleErrors).toEqual([]);
  expect(problems.failedRequests).toEqual([]);
});

test('Print theme and fonts', async ({ page }) => {
  const origin = new URL(RESUME_URL).origin;
  const requests: string[] = [];
  page.on('request', (req) => requests.push(req.url()));
  await openResume(page);

  const sheet = page.locator('.s-sheet');
  await expect(sheet).toHaveAttribute('data-theme', 'print');
  expect(await sheet.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
    'rgb(255, 255, 255)',
  );
  expect(
    await page.locator('.hx-cv__name').evaluate((el) => getComputedStyle(el).fontFamily),
  ).toMatch(/^"Space Grotesk"/);

  // Every face the page uses has loaded; none failed. Faces the page never
  // renders (other weights, the Latin Extended ranges, Pixelify Sans from the
  // site's shared fonts.css) stay `unloaded`: the browser never fetches them.
  const faces = await page.evaluate(() =>
    Array.from(document.fonts, (f) => ({ family: f.family, weight: f.weight, status: f.status })),
  );
  expect(faces.filter((f) => f.status !== 'loaded' && f.status !== 'unloaded')).toEqual([]);
  const loaded = new Set(
    faces.filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')),
  );
  expect([...loaded].sort()).toEqual(['Inter', 'JetBrains Mono', 'Space Grotesk']);

  const fontRequests = requests.filter((url) => url.endsWith('.woff2'));
  expect(fontRequests.length).toBeGreaterThan(0);
  expect(requests.filter((url) => new URL(url).origin !== origin)).toEqual([]);
});

test('Fits the sheet', async ({ page }) => {
  await openResume(page);
  const fit = await page.locator('.s-sheet').evaluate((sheet) => {
    const s = sheet.getBoundingClientRect();
    const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let top = Number.POSITIVE_INFINITY;
    let left = Number.POSITIVE_INFINITY;
    let right = Number.NEGATIVE_INFINITY;
    let bottom = Number.NEGATIVE_INFINITY;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim()) continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        top = Math.min(top, r.top - s.top);
        left = Math.min(left, r.left - s.left);
        right = Math.max(right, r.right - s.left);
        bottom = Math.max(bottom, r.bottom - s.top);
      }
    }
    return { scrollHeight: sheet.scrollHeight, width: s.width, top, left, right, bottom };
  });
  expect(fit.width).toBe(SHEET.width);
  expect(fit.scrollHeight).toBeLessThanOrEqual(SHEET.height);
  expect(fit.top).toBeGreaterThanOrEqual(SHEET.margin);
  expect(fit.left).toBeGreaterThanOrEqual(SHEET.margin);
  expect(fit.right).toBeLessThanOrEqual(SHEET.width - SHEET.margin);
  expect(fit.bottom).toBeLessThanOrEqual(SHEET.height - SHEET.margin);
});

test('Same skills', async ({ page }) => {
  await page.goto('');
  const chips = await page.locator('#top .hx-chips .hx-chip').evaluateAll((els) =>
    els.map((el) => ({
      text: (el.textContent ?? '').trim(),
      learning: el.classList.contains('hx-chip--learning'),
    })),
  );
  await openResume(page);
  const list = async (name: string) =>
    ((await page.locator(`dd[data-skills="${name}"]`).textContent()) ?? '')
      .split(' · ')
      .map((s) => s.trim());
  const core = await list('core');
  const also = await list('also');
  const learning = await list('learning');

  expect([...core, ...also], 'Core then Also = the site’s non-learning chips, in order').toEqual(
    chips.filter((c) => !c.learning).map((c) => c.text),
  );
  expect(learning, 'Learning = the site’s learning chips, in order').toEqual(
    chips.filter((c) => c.learning).map((c) => c.text),
  );
});

test('No duplicated sentences', async ({ request }) => {
  const site = await (await request.get('')).text();
  const template = readFileSync(
    join(import.meta.dirname, '..', '..', 'resume', 'index.html'),
    'utf8',
  );
  const duplicates = duplicatedSentences(template, site);
  expect(
    duplicates,
    `Résumé-only text also on the site; make it a data-cv slot:\n${duplicates.join('\n')}`,
  ).toEqual([]);
});
