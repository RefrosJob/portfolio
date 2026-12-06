import type { Page } from '@playwright/test';
import { LANDING_COPY } from './fixtures/copy/landing';
import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';

// Landing content (SITE-007). Runs on desktop (1440×900) and phone (390×844).

const isPhone = () => test.info().project.name === 'phone';

/** Collapses runs of whitespace (including the status's &nbsp;) to one space. */
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

const landing = (page: Page) => page.locator('section#top');

/** Every child of the landing's two stagger groups (text column and fact tiles). */
const STAGGER_CHILDREN = '#top .hx-stagger > *';

type Box = { left: number; right: number; top: number; bottom: number; width: number };

async function box(page: Page, selector: string): Promise<Box> {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error(`${sel} not found`);
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
  }, selector);
}

async function staggerStyles(page: Page) {
  return page.evaluate(
    (sel) =>
      Array.from(document.querySelectorAll(sel), (el) => {
        const cs = getComputedStyle(el);
        return { cls: el.className, opacity: cs.opacity, transform: cs.transform };
      }),
    STAGGER_CHILDREN,
  );
}

test('Copy matches the design', async ({ page, problems }) => {
  await page.goto('');
  const top = landing(page);

  // textContent, not innerText: the DS uppercases labels and buttons with CSS,
  // and the design's copy is the DOM text.
  const text = async (selector: string) => norm((await top.locator(selector).textContent()) ?? '');
  const texts = async (selector: string) =>
    (await top.locator(selector).allTextContents()).map(norm);

  expect(await text('.hx-status')).toBe(LANDING_COPY.status);
  expect(await text('h1.s-landing__name')).toBe(LANDING_COPY.name);
  // The role's two lines are the text nodes either side of its <br>.
  const roleLines = await top
    .locator('.s-landing__role')
    .evaluate((el) =>
      Array.from(el.childNodes, (n) => (n.nodeName === 'BR' ? '\n' : (n.textContent ?? ''))).join(
        '',
      ),
    );
  expect(roleLines.split('\n').map(norm)).toEqual([...LANDING_COPY.role]);
  await expect(top.locator('.s-landing__role br')).toHaveCount(1);
  expect(await text('.s-landing__lede')).toBe(LANDING_COPY.lede);

  expect(await texts('.s-actions a')).toEqual(LANDING_COPY.ctas.map((c) => c.label));
  expect(await texts('.hx-chips .hx-chip')).toEqual([
    ...LANDING_COPY.coreChips,
    ...LANDING_COPY.learningChips,
  ]);

  const facts = await top.locator('.s-facts .hx-fact').evaluateAll((els) =>
    els.map((el) => ({
      value: el.querySelector('.hx-fact__value')?.textContent ?? '',
      label: el.querySelector('.hx-fact__label')?.textContent ?? '',
    })),
  );
  expect(facts.map((f) => ({ value: norm(f.value), label: norm(f.label) }))).toEqual(
    LANDING_COPY.facts.map((f) => ({ ...f })),
  );

  expect(problems.consoleErrors).toEqual([]);
  expect(problems.failedRequests).toEqual([]);
});

test('CTA targets', async ({ page }) => {
  await page.goto('');
  const ctas = await landing(page)
    .locator('.s-actions a')
    .evaluateAll((els) =>
      els.map((a) => ({
        label: (a.textContent ?? '').trim(),
        href: a.getAttribute('href'),
        target: a.getAttribute('target'),
        cls: a.className,
      })),
    );
  expect(ctas.map(({ label, href }) => ({ label, href }))).toEqual(
    LANDING_COPY.ctas.map((c) => ({ ...c })),
  );
  expect(ctas).toHaveLength(4);
  expect(ctas.map((c) => c.target)).toEqual([null, null, null, null]);
  expect(ctas.map((c) => c.cls)).toEqual([
    'hx-btn',
    'hx-btn hx-btn--ghost',
    'hx-btn hx-btn--ghost',
    'hx-btn hx-btn--ghost',
  ]);
});

test('Résumé opens the PDF', async ({ page, request }) => {
  await page.goto('');
  const button = landing(page).locator('.s-actions').getByRole('link', { name: 'Résumé (PDF)' });
  await expect(button).toHaveCount(1);
  await expect(button).not.toHaveAttribute('download');
  // Requested, not clicked: a navigation to a PDF downloads in headless Chromium.
  const href = await button.evaluate((a: HTMLAnchorElement) => a.href);
  expect(new URL(href).pathname).toBe('/portfolio/resume.pdf');
  const response = await request.get(href);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(/^application\/pdf/);
});

test('Chips in order with the learning style', async ({ page }) => {
  await page.goto('');
  // A real list with that accessible name, not a label on a role-less div.
  const list = landing(page).getByRole('list', { name: LANDING_COPY.chipsLabel, exact: true });
  await expect(list).toHaveCount(1);
  await expect(list).toHaveClass('hx-chips');
  const items = list.getByRole('listitem');
  await expect(items).toHaveCount(
    LANDING_COPY.coreChips.length + LANDING_COPY.learningChips.length,
  );
  const chips = await items.evaluateAll((els) =>
    els.map((el) => ({
      text: (el.textContent ?? '').trim(),
      learning: el.classList.contains('hx-chip--learning'),
    })),
  );
  expect(chips.map((c) => c.text)).toEqual([
    ...LANDING_COPY.coreChips,
    ...LANDING_COPY.learningChips,
  ]);
  expect(chips.map((c) => c.learning)).toEqual([
    ...LANDING_COPY.coreChips.map(() => false),
    ...LANDING_COPY.learningChips.map(() => true),
  ]);
});

test('Portrait loads', async ({ page }) => {
  await page.goto('');
  const img = landing(page).locator('.s-landing__aside .hx-portrait img');
  await expect(img).toHaveCount(1);
  await expect(img).toHaveAttribute('alt', LANDING_COPY.portraitAlt);
  await expect(img).toHaveAttribute('width', /^\d+$/);
  await expect(img).toHaveAttribute('height', /^\d+$/);
  await expect(img).not.toHaveAttribute('loading', 'lazy');
  await expect
    .poll(() => img.evaluate((el: HTMLImageElement) => (el.complete ? el.naturalWidth : 0)))
    .toBeGreaterThan(0);
  // Served from the site itself (hashed by Vite under the base path).
  expect(await img.evaluate((el: HTMLImageElement) => new URL(el.src).pathname)).toMatch(
    /^\/portfolio\/assets\/portrait-2026-hex-[\w-]+\.jpg$/,
  );
});

test('Desktop and phone layouts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');

  const portrait = await box(page, '#top .hx-portrait');
  const factTops = await page.evaluate(() =>
    Array.from(document.querySelectorAll('#top .s-facts .hx-fact'), (el) =>
      Math.round(el.getBoundingClientRect().top),
    ),
  );
  expect(factTops).toHaveLength(4);

  if (isPhone()) {
    const status = await box(page, '#top .hx-status');
    expect(portrait.bottom, 'portrait above the status pill').toBeLessThanOrEqual(status.top);
    expect(Math.abs(portrait.left - status.left), 'portrait start-aligned').toBeLessThan(1);
    expect(portrait.width).toBeCloseTo(168, 0);
    expect(new Set(factTops).size, 'tiles in two rows').toBe(2);
  } else {
    const lede = await box(page, '#top .s-landing__lede');
    expect(portrait.left, 'portrait right of the lede').toBeGreaterThan(lede.right);
    expect(new Set(factTops).size, 'tiles in one row').toBe(1);
  }

  const asideAfterMain = await page.evaluate(() => {
    const main = document.querySelector('#top .s-landing__main');
    const aside = document.querySelector('#top .s-landing__aside');
    if (!main || !aside) return false;
    return Boolean(main.compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(asideAfterMain, '.s-landing__aside follows .s-landing__main in the DOM').toBe(true);
});

test('Name size per breakpoint', async ({ page }) => {
  await page.goto('');
  const size = await page.locator('#top h1.s-landing__name').evaluate((el) => {
    const cs = getComputedStyle(el);
    return { fontSize: cs.fontSize, lineHeight: cs.lineHeight };
  });
  expect(size).toEqual(
    isPhone() ? { fontSize: '48px', lineHeight: '52px' } : { fontSize: '72px', lineHeight: '76px' },
  );
});

test('Reduced motion shows everything at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  const styles = await staggerStyles(page);
  // 6 text-column children and 4 fact tiles.
  expect(styles).toHaveLength(10);
  for (const s of styles) {
    expect(s.opacity, `${s.cls} opacity`).toBe('1');
    expect(s.transform, `${s.cls} transform`).toBe('none');
  }
});

test('Content visible after the stagger', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('');
  await page.waitForTimeout(1500);
  const styles = await staggerStyles(page);
  expect(styles).toHaveLength(10);
  for (const s of styles) expect(s.opacity, `${s.cls} opacity`).toBe('1');
});

test('Landing has no serious accessibility violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await expect(landing(page).locator('.hx-portrait img')).toBeVisible();
  await expectNoSeriousA11yViolations(page);
});
