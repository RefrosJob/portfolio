import type { Page } from '@playwright/test';
import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';

// Landing hex field (SITE-023 part 1). Desktop (fine pointer) and phone (touch).

const isPhone = () => test.info().project.name === 'phone';

/** The landing's --mx / --my, as set inline on the section. */
const glow = (page: Page) =>
  page.locator('#top').evaluate((el) => ({
    mx: el.style.getPropertyValue('--mx'),
    my: el.style.getPropertyValue('--my'),
    drift: el.querySelector('.hx-field')?.classList.contains('hx-field--drift') ?? false,
  }));

/** Waits for two animation frames, so a pending pointer write has landed. */
const nextFrames = (page: Page) =>
  page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))),
  );

async function landingBox(page: Page) {
  const box = await page.locator('#top').boundingBox();
  if (!box) throw new Error('landing has no box');
  return box;
}

test('Field is decorative', async ({ page }) => {
  await page.goto('');
  const field = page.locator('#top > .hx-field');
  await expect(field).toHaveCount(1);
  await expect(field).toHaveAttribute('aria-hidden', 'true');
  await expect(field.locator('.hx-field__glow')).toHaveCount(1);
  expect(await field.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');

  // Every landing link is the element hit at its own centre, over the field.
  const hits = await page.locator('#top a').evaluateAll((links) =>
    links.map((a) => {
      const r = a.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { href: a.getAttribute('href'), ok: !!hit && (hit === a || a.contains(hit)) };
    }),
  );
  expect(hits.length).toBeGreaterThan(0);
  for (const h of hits) expect(h.ok, `${h.href} is clickable over the field`).toBe(true);

  // A real click reaches a link (GitHub; external navigation stubbed).
  await page.route('https://github.com/**', (route) =>
    route.fulfill({ status: 200, body: 'stub' }),
  );
  await page.locator('#top .s-actions').getByRole('link', { name: 'GitHub' }).click();
  await expect(page).toHaveURL('https://github.com/RefrosJob');
});

test('Glow follows the pointer', async ({ page }) => {
  test.skip(isPhone(), 'fine pointer only (desktop)');
  await page.goto('');
  const box = await landingBox(page);
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.5);
  await nextFrames(page);

  const g = await glow(page);
  expect(Number.parseFloat(g.mx)).toBeCloseTo(25, 0);
  expect(Math.abs(Number.parseFloat(g.mx) - 25)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(Number.parseFloat(g.my) - 50)).toBeLessThanOrEqual(0.5);
  expect(g.mx).toMatch(/^\d+\.\d%$/);
  expect(g.drift).toBe(false);
});

test('Pointer leaves', async ({ page }) => {
  test.skip(isPhone(), 'fine pointer only (desktop)');
  await page.goto('');
  const box = await landingBox(page);
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.5);
  await nextFrames(page);
  expect((await glow(page)).drift).toBe(false);

  // Out over the nav, which is outside the landing.
  await page.mouse.move(box.x + box.width * 0.5, 10);
  await nextFrames(page);
  expect(await glow(page)).toEqual({ mx: '70%', my: '30%', drift: true });
});

test('Touch device drifts', async ({ page }) => {
  test.skip(!isPhone(), 'touch device (phone project)');
  await page.goto('');
  expect(await page.evaluate(() => matchMedia('(pointer: fine)').matches)).toBe(false);
  expect(await glow(page)).toEqual({ mx: '70%', my: '30%', drift: true });

  await page.locator('#top .s-landing__lede').tap();
  await nextFrames(page);
  expect(await glow(page)).toEqual({ mx: '70%', my: '30%', drift: true });
  // The drift animation runs by itself.
  const running = await page
    .locator('#top .hx-field__glow')
    .evaluate((el) => el.getAnimations().filter((a) => a.playState === 'running').length);
  expect(running).toBeGreaterThan(0);
});

test('Reduced motion is static', async ({ page }) => {
  test.skip(isPhone(), 'scenario is at 1440×900');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  const box = await landingBox(page);
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.5);
  await nextFrames(page);
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.2);
  await nextFrames(page);

  const g = await glow(page);
  expect([g.mx, g.my]).toEqual(['70%', '30%']);
  const running = await page
    .locator('#top .hx-field__glow')
    .evaluate((el) => el.getAnimations().filter((a) => a.playState === 'running').length);
  expect(running).toBe(0);
});

test('Contrast with the glow under the lede', async ({ page }) => {
  test.skip(isPhone(), 'scenario is at 1440×900');
  await page.goto('');
  const lede = await page.locator('#top .s-landing__lede').boundingBox();
  if (!lede) throw new Error('lede has no box');
  await page.mouse.move(lede.x + lede.width / 2, lede.y + lede.height / 2);
  await nextFrames(page);
  expect((await glow(page)).drift).toBe(false);
  await expectNoSeriousA11yViolations(page, '#top');
});
