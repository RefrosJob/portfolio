import type { Page } from '@playwright/test';
import { expect, test } from './support/fixtures';
import { expectInViewBelowNav, SECTIONS, waitForScrollToSettle } from './support/page-shell';

// No dead menu button without JavaScript (SITE-024 part 1): with scripting off
// the CSS `scripting` media feature hides the button; with it on, nothing changes.
// Axe isn't rerun here: no markup changes.

const isPhone = () => test.info().project.name === 'phone';
const menuButton = (page: Page) => page.locator('nav.hx-nav .hx-menu-btn');
const sheet = (page: Page) => page.locator('#menu-sheet');
const display = (page: Page) => menuButton(page).evaluate((el) => getComputedStyle(el).display);

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('Phone without JavaScript', async ({ page }) => {
    test.skip(!isPhone(), 'scenario is at 390×844');
    await page.goto('');
    expect(await page.evaluate(() => matchMedia('(scripting: none)').matches)).toBe(true);
    expect(await display(page)).toBe('none');
    await expect(menuButton(page)).toBeHidden();
    await expect(sheet(page)).toBeHidden();
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);

    // The brand link is a plain anchor: from a scrolled position it brings #top back.
    await page.evaluate(() => window.scrollTo({ top: 3000, behavior: 'instant' }));
    await page.locator('nav.hx-nav .hx-nav__brand').click();
    await waitForScrollToSettle(page);
    const top = await page.evaluate(() => document.getElementById('top')?.getBoundingClientRect());
    expect(top?.top).toBeGreaterThanOrEqual(0);
    expect(top?.top).toBeLessThan(844);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('Deep link without JavaScript', async ({ page }) => {
    test.skip(!isPhone(), 'scenario is at 390×844');
    const gamedev = SECTIONS.find((s) => s.id === 'gamedev');
    await page.goto('#gamedev');
    await expectInViewBelowNav(page, `#${gamedev?.titleId}`);
  });

  test('Deep links jump without JavaScript', async ({ page }) => {
    // Without scripting a load-time smooth scroll keeps a target measured with
    // the fallback fonts; an instant jump is corrected by scroll anchoring.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('#gamedev');
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    ).toBe('auto');
  });

  test('Contact Copy hidden without JavaScript', async ({ page }) => {
    // Script-only like the menu button (page-shell.md:43); the address stays a mailto link.
    await page.goto('');
    await expect(page.locator('#contact-copy button')).toBeHidden();
    await expect(page.locator('#contact-copy a[href^="mailto:"]')).toBeVisible();
  });

  test('Desktop without JavaScript', async ({ page }) => {
    test.skip(isPhone(), 'scenario is at 1440×900');
    await page.goto('');
    await expect(menuButton(page)).toBeHidden();
    const links = page.locator('nav.hx-nav .hx-nav__links a');
    await expect(links).toHaveCount(SECTIONS.length);
    for (const s of SECTIONS) {
      await expect(links.getByText(s.nav, { exact: true })).toBeVisible();
    }
  });
});

test('Contact Copy shown with JavaScript', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('#contact-copy button')).toBeVisible();
});

test('Phone with JavaScript is unchanged', async ({ page }) => {
  test.skip(!isPhone(), 'scenario is at 390×844');
  await page.goto('');
  await expect(menuButton(page)).toBeVisible();
  // The DS sets `display: inline-flex`; as a flex item of the nav it computes
  // to the blockified `flex`, as it did before this change.
  expect(await display(page)).toBe('flex');
  await menuButton(page).tap();
  await expect(sheet(page)).toBeVisible();
});
