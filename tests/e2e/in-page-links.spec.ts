import { expect, test } from './support/fixtures';
import { expectInViewBelowNav, SECTIONS, waitForScrollToSettle } from './support/page-shell';

// Runs in both Playwright projects: desktop (1440×900) and phone (390×844).
// The nav links themselves are hidden on phones (the menu comes in SITE-006).

const isDesktop = () => test.info().project.name === 'desktop';

test('Each nav link reaches its section', async ({ page }) => {
  test.skip(!isDesktop(), 'scenario is at 1440×900');
  await page.goto('');
  const links = page.getByRole('navigation', { name: 'Sections' }).locator('.hx-nav__links a');

  for (const [i, s] of SECTIONS.entries()) {
    await links.nth(i).click();
    await expect(page).toHaveURL(new RegExp(`#${s.id}$`));
    expect(new URL(page.url()).hash).toBe(`#${s.id}`);
    await expectInViewBelowNav(page, `#${s.titleId}`);
  }
});

test('Brand and Back to top return to the top', async ({ page }) => {
  await page.goto('');
  const scrollToBottom = async () => {
    await page.evaluate(() =>
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
    );
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  };

  for (const target of [
    page.locator('nav a.hx-nav__brand'),
    page.locator('#contact footer').getByRole('link', { name: 'Back to top ↑' }),
  ]) {
    await scrollToBottom();
    await target.click();
    await expect(page).toHaveURL(/#top$/);
    await waitForScrollToSettle(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('h1')).toBeInViewport();
  }
});

test('Deep link opens at its section', async ({ page }) => {
  await page.goto('#gamedev');
  expect(new URL(page.url()).pathname).toBe('/portfolio/');
  await expectInViewBelowNav(page, '#gd-title');
});

test('Links work without JavaScript', async ({ browser, baseURL }) => {
  test.skip(!isDesktop(), 'scenario is at 1440×900');
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 900 },
    baseURL,
  });
  try {
    const page = await context.newPage();
    await page.goto('');
    await page
      .getByRole('navigation', { name: 'Sections' })
      .getByRole('link', { name: 'Contact', exact: true })
      .click();
    await expect(page).toHaveURL(/#contact$/);
    expect(new URL(page.url()).hash).toBe('#contact');
    await expectInViewBelowNav(page, '#contact-title');
  } finally {
    await context.close();
  }
});

test('Smooth scrolling follows the motion preference', async ({ page }) => {
  const scrollBehavior = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('');
  expect(await scrollBehavior()).toBe('smooth');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await scrollBehavior()).toBe('auto');
});
