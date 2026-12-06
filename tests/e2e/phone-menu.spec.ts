import type { Page } from '@playwright/test';
import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';
import { expectInViewBelowNav, SECTIONS } from './support/page-shell';

// Phone menu (≤ 720px). The scenarios run on the phone project (390×844);
// the desktop project only checks that the button stays hidden.

const isPhone = () => test.info().project.name === 'phone';

const nav = (page: Page) => page.getByRole('navigation', { name: 'Sections' });
const menuButton = (page: Page) => page.locator('nav.hx-nav .hx-menu-btn');
const sheet = (page: Page) => page.locator('#menu-sheet');
const sheetLinks = (page: Page) => sheet(page).locator('a');

async function openMenu(page: Page): Promise<void> {
  await menuButton(page).click();
  await expect(sheet(page)).toBeVisible();
}

test('Button shown on phones only', async ({ page }) => {
  await page.goto('');
  if (!isPhone()) {
    await expect(menuButton(page)).toBeHidden();
    return;
  }
  const button = nav(page).getByRole('button', { name: 'Open menu' });
  await expect(button).toBeVisible();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toHaveAttribute('aria-controls', 'menu-sheet');
  const box = await button.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(44);
  expect(box?.height).toBeGreaterThanOrEqual(44);
});

test.describe('on phones', () => {
  test.beforeEach(() => {
    test.skip(!isPhone(), 'scenario is at 390×844');
  });

  test('Sheet links and button', async ({ page }) => {
    await page.goto('');
    await openMenu(page);

    const links = sheetLinks(page);
    await expect(links).toHaveCount(SECTIONS.length + 1);
    for (const [i, s] of SECTIONS.entries()) {
      const link = links.nth(i);
      await expect(link).toHaveText(s.nav);
      await expect(link).toHaveAttribute('href', `#${s.id}`);
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(48);
    }
    const email = links.nth(SECTIONS.length);
    await expect(email).toHaveText('Email me');
    await expect(email).toHaveClass(/\bhx-btn\b/);
    expect(await email.getAttribute('href')).toMatch(/^mailto:/);

    // The sheet sits under the 64px bar, full width.
    const box = await sheet(page).boundingBox();
    expect(box?.y).toBe(64);
    expect(box?.x).toBe(0);
    expect(box?.width).toBe(390);
  });

  test('Open and close with the button', async ({ page }) => {
    await page.goto('');
    const button = menuButton(page);

    await button.tap();
    await expect(sheet(page)).toBeVisible();
    await expect(button).toHaveAccessibleName('Close menu');
    await expect(button).toHaveAttribute('aria-expanded', 'true');

    await button.tap();
    await expect(sheet(page)).toBeHidden();
    await expect(button).toHaveAccessibleName('Open menu');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('Closed sheet is not reachable', async ({ page }) => {
    await page.goto('');
    await expect(sheet(page)).toBeHidden();

    // Tab through the whole page: no sheet link takes focus.
    const sheetFocused: boolean[] = [];
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab');
      sheetFocused.push(
        await page.evaluate(() => !!document.activeElement?.closest('#menu-sheet')),
      );
    }
    expect(sheetFocused).not.toContain(true);

    const snapshot = await nav(page).ariaSnapshot();
    expect(snapshot).not.toContain('Email me');
    expect(snapshot).not.toMatch(/link "Gamedev"/);
  });

  test('Menu link to Gamedev', async ({ page }) => {
    await page.goto('');
    await openMenu(page);
    await sheet(page).getByRole('link', { name: 'Gamedev', exact: true }).tap();

    await expect(sheet(page)).toBeHidden();
    await expect(page).toHaveURL(/#gamedev$/);
    expect(new URL(page.url()).hash).toBe('#gamedev');
    await expectInViewBelowNav(page, '#gd-title');
    await expect(page.locator('section#gamedev')).toBeFocused();
  });

  test('Escape closes and returns focus', async ({ page }) => {
    await page.goto('');
    await menuButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(sheet(page)).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(sheetLinks(page).first()).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(sheet(page)).toBeHidden();
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(menuButton(page)).toBeFocused();
  });

  test('Resize to desktop closes', async ({ page }) => {
    await page.goto('');
    await openMenu(page);

    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(sheet(page)).toBeHidden();
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(menuButton(page)).toBeVisible();
    await expect(menuButton(page)).toHaveAccessibleName('Open menu');
    await expect(sheet(page)).toBeHidden();
  });

  test('Tab into the sheet', async ({ page }) => {
    await page.goto('');
    await menuButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(sheet(page)).toBeVisible();

    const expected = [...SECTIONS.map((s) => s.nav), 'Email me'];
    for (const text of expected) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const style = getComputedStyle(el);
        return {
          text: el.textContent?.trim(),
          inSheet: !!el.closest('#menu-sheet'),
          focusVisible: el.matches(':focus-visible'),
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          outlineColor: style.outlineColor,
        };
      });
      expect(focused.text).toBe(text);
      expect(focused.inSheet).toBe(true);
      expect(focused.focusVisible).toBe(true);
      expect(focused.outlineStyle).toBe('solid');
      expect(focused.outlineWidth).toBe('2px');
      expect(focused.outlineColor).toBe('rgb(255, 176, 46)');
    }
  });

  test('No focus ring around the section a menu link focuses', async ({ page }) => {
    await page.goto('');
    await menuButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(sheet(page)).toBeVisible();
    const index = SECTIONS.findIndex((s) => s.id === 'gamedev');
    for (let i = 0; i <= index; i++) await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveText('Gamedev');
    await page.keyboard.press('Enter');
    await expect(sheet(page)).toBeHidden();
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('gamedev');
    const focused = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      return {
        focusVisible: el.matches(':focus-visible'),
        outline: getComputedStyle(el).outlineStyle,
      };
    });
    // Chromium matches :focus-visible here; the page rule removes the DS ring.
    expect(focused.focusVisible).toBe(true);
    expect(focused.outline).toBe('none');
  });

  test('Accessibility scan with the menu open', async ({ page }) => {
    await page.goto('');
    await openMenu(page);
    await expectNoSeriousA11yViolations(page);
  });

  test('No console errors while using the menu', async ({ page, problems }) => {
    await page.goto('');
    await openMenu(page);
    await sheet(page).getByRole('link', { name: 'Contact', exact: true }).tap();
    await expect(sheet(page)).toBeHidden();
    expect(problems.consoleErrors).toEqual([]);
    expect(problems.failedRequests).toEqual([]);
  });
});
