import { GAMEDEV_COPY } from './fixtures/copy/gamedev';
import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';
import { expectInViewBelowNav } from './support/page-shell';
import {
  expectNoHorizontalScrollAt320,
  norm,
  revealSection,
  textOf,
  textsOf,
  topsOf,
} from './support/sections';

// Gamedev zone (SITE-023 part 7). Desktop (1440×900) and phone (390×844).

const isPhone = () => test.info().project.name === 'phone';

const GD_BG = 'rgb(32, 37, 49)';
const GD_BLUE = 'rgb(71, 140, 191)';

test('Godot ground and bands', async ({ page }) => {
  await page.goto('');
  const section = page.locator('section#gamedev');
  await expect(section).toHaveClass(/\bs-gamedev\b/);
  const children = await section.evaluate((el) =>
    Array.from(el.children, (c) => ({ cls: c.className, hidden: c.getAttribute('aria-hidden') })),
  );
  expect(children).toEqual([
    { cls: 'hx-px-band', hidden: 'true' },
    { cls: 'hx-zone-godot s-gamedev__body', hidden: null },
    { cls: 'hx-px-band hx-px-band--out', hidden: 'true' },
  ]);

  const zone = section.locator('.hx-zone-godot');
  expect(await zone.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(GD_BG);

  // No text in the zone is drawn in Godot blue.
  const blueText = await zone.evaluate((root, blue) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const hits: string[] = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const host = n.parentElement;
      if (!host || !n.textContent?.trim()) continue;
      if (getComputedStyle(host).color === blue) hits.push(n.textContent.trim());
    }
    return hits;
  }, GD_BLUE);
  expect(blueText).toEqual([]);

  // Contact follows the out band.
  expect(await section.evaluate((el) => el.nextElementSibling?.id)).toBe('contact');
});

test('Anchor still works', async ({ page }) => {
  await page.goto('#gamedev');
  await expectInViewBelowNav(page, '#gd-title');

  if (!isPhone()) {
    await page.goto('');
    await page
      .getByRole('navigation', { name: 'Sections' })
      .locator('.hx-nav__links a', { hasText: 'Gamedev' })
      .click();
    await expect(page).toHaveURL(/#gamedev$/);
    await expectInViewBelowNav(page, '#gd-title');
  } else {
    await page.goto('');
    await page.locator('nav .hx-menu-btn').click();
    await page.locator('#menu-sheet').getByRole('link', { name: 'Gamedev' }).click();
    await expect(page).toHaveURL(/#gamedev$/);
    await expectInViewBelowNav(page, '#gd-title');
  }
  const section = page.locator('section#gamedev');
  await expect(section).toHaveAttribute('aria-labelledby', 'gd-title');
  await expect(section).toHaveAttribute('tabindex', '-1');
});

test('Copy and pixel title', async ({ page }) => {
  await page.goto('');
  const zone = page.locator('#gamedev .hx-zone-godot');
  expect(await textOf(zone.locator('.hx-section-header .hx-label'))).toBe(GAMEDEV_COPY.label);
  const h2 = zone.locator('h2#gd-title');
  expect(await textOf(h2)).toBe(GAMEDEV_COPY.title);
  expect(await h2.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^"Pixelify Sans"/);

  expect(await textsOf(zone.locator('.s-prose p'))).toEqual([...GAMEDEV_COPY.paragraphs]);
  expect(await textsOf(zone.locator('.hx-chips .hx-chip'))).toEqual([...GAMEDEV_COPY.chips]);
  await expect(zone.getByRole('img', { name: GAMEDEV_COPY.mascot.alt, exact: true })).toHaveClass(
    /hx-mascot--sleep/,
  );
  expect(await textOf(zone.locator('.s-gamedev__bot .hx-label'))).toBe(GAMEDEV_COPY.mascot.caption);
  expect(await textOf(zone.locator('h3.s-sub'))).toBe(GAMEDEV_COPY.sub);

  const levels = await zone.locator('.hx-levels > .hx-level').evaluateAll((els) =>
    els.map((el) => ({
      no: el.querySelector('.hx-level__no')?.textContent ?? '',
      title: el.querySelector('.hx-level__title')?.textContent ?? '',
      hint: el.querySelector('.hx-level__hint')?.textContent ?? '',
    })),
  );
  expect(levels.map((l) => ({ no: norm(l.no), title: norm(l.title), hint: norm(l.hint) }))).toEqual(
    GAMEDEV_COPY.levels.map((l) => ({ ...l })),
  );
});

test('Tiles are not links', async ({ page }) => {
  await page.goto('');
  const tiles = page.locator('#gamedev .hx-levels > .hx-level');
  await expect(tiles).toHaveCount(3);
  await expect(tiles.locator('a, button')).toHaveCount(0);
  const accent = await tiles.evaluateAll((els) =>
    els.map((el) => el.classList.contains('hx-px-panel--accent')),
  );
  expect(accent).toEqual([true, false, false]);
  const borders = await tiles.evaluateAll((els) =>
    els.map((el) => getComputedStyle(el).backgroundColor),
  );
  expect(borders[0]).toBe(GD_BLUE);
  expect(borders[1]).not.toBe(GD_BLUE);
  // The keyhole is drawn in the Godot ground colour, from the token.
  const keyholes = await tiles
    .locator('.s-level__keyhole')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).fill));
  expect(keyholes).toEqual([GD_BG, GD_BG, GD_BG]);
});

test('Mascot animates', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#gamedev .s-gamedev__body');
  const running = await page
    .locator('#gamedev .hx-mascot--sleep')
    .evaluate((el) => el.getAnimations().filter((a) => a.playState === 'running').length);
  expect(running).toBeGreaterThan(0);
});

test('Reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  const running = await page.locator('#gamedev').evaluate((section) => {
    const targets = [
      section.querySelector('.hx-mascot--sleep'),
      ...Array.from(section.querySelectorAll('.hx-px-band')),
    ];
    return document.getAnimations().filter((a) => {
      const target = (a.effect as KeyframeEffect | null)?.target ?? null;
      return target && targets.includes(target) && a.playState === 'running';
    }).length;
  });
  expect(running).toBe(0);
  expect(
    await page
      .locator('#gamedev .hx-mascot--sleep')
      .evaluate((el) => getComputedStyle(el).backgroundPositionX),
  ).toBe('0px');
});

test('Layout at both widths', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#gamedev .s-gamedev__body');
  const tops = await topsOf(page.locator('#gamedev .hx-levels > .hx-level'));
  const chips = await page.locator('#gamedev .hx-chips').boundingBox();
  const bot = await page.locator('#gamedev .s-gamedev__bot').boundingBox();
  const prose = await page.locator('#gamedev .s-prose').boundingBox();
  if (!chips || !bot || !prose) throw new Error('missing boxes');

  if (isPhone()) {
    expect(tops[1]).toBeGreaterThan(tops[0]);
    expect(tops[2]).toBeGreaterThan(tops[1]);
    expect(bot.y).toBeGreaterThanOrEqual(chips.y + chips.height);
  } else {
    expect(new Set(tops).size).toBe(1);
    expect(bot.x).toBeGreaterThanOrEqual(prose.x + prose.width);
  }
  await expectNoHorizontalScrollAt320(page);
});

test('Accessibility of the zone', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#gamedev .s-gamedev__body');
  await expectNoSeriousA11yViolations(page, '#gamedev');
});
