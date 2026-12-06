import type { Locator, Page } from '@playwright/test';
import { ADDRESS } from './fixtures/copy/contact';
import { expectNoSeriousA11yViolations, waitForTimeBasedAnimations } from './support/axe';
import { expect, test } from './support/fixtures';
import { norm } from './support/sections';

// Email fallback dialog (SITE-023 part 5). Desktop (1440×900) and phone (390×844).

const isPhone = () => test.info().project.name === 'phone';

const TITLE = 'Nothing happened? Write to this email instead!';
const TEXT =
  "The button tries to open your mail app. If it didn't, copy the address and write from wherever you read email.";

const dialog = (page: Page) => page.locator('dialog#mail-dialog');
const landingMail = (page: Page) =>
  page.locator('#top .s-actions').getByRole('link', { name: 'Email me' });
const roleMail = (page: Page) => page.getByRole('link', { name: 'Email about a role' });
const projectMail = (page: Page) => page.getByRole('link', { name: 'Email about a project' });
const addressMail = (page: Page) => page.locator('#contact a.s-contact__email');
const menuButton = (page: Page) => page.locator('nav .hx-menu-btn');

/**
 * Records, for every click on a mailto link, whether its default action was
 * prevented once every page listener has run (a window listener runs last),
 * then stops the navigation so the test browser doesn't hand it to the OS.
 */
async function watchMailtoClicks(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __mailClicks: { href: string; prevented: boolean }[] };
    w.__mailClicks = [];
    window.addEventListener('click', (event) => {
      const a = (event.target as Element | null)?.closest?.('a[href^="mailto:"]');
      if (!a) return;
      w.__mailClicks.push({
        href: a.getAttribute('href') ?? '',
        prevented: event.defaultPrevented,
      });
      event.preventDefault();
    });
  });
}

const mailClicks = (page: Page) =>
  page.evaluate(
    () =>
      (window as unknown as { __mailClicks: { href: string; prevented: boolean }[] }).__mailClicks,
  );

async function closeWith(page: Page, how: 'close' | 'escape'): Promise<void> {
  if (how === 'close') await dialog(page).getByRole('button', { name: 'Close' }).click();
  else await page.keyboard.press('Escape');
  await expect(dialog(page)).not.toHaveAttribute('open');
}

async function openFrom(page: Page, link: Locator): Promise<void> {
  await link.click();
  await expect(dialog(page)).toHaveAttribute('open', '');
}

test('Mail link not cancelled', async ({ page }) => {
  await watchMailtoClicks(page);
  await page.goto('');
  await landingMail(page).click();
  await expect(dialog(page)).toHaveAttribute('open', '');
  expect(await mailClicks(page)).toEqual([{ href: `mailto:${ADDRESS}`, prevented: false }]);
});

test('Mail link opens the mail app without the watcher', async ({ page, problems }) => {
  // Without the test's own preventDefault the mailto navigation really runs:
  // the page stays, and the dialog opens alongside.
  await page.goto('');
  await landingMail(page).click();
  await expect(dialog(page)).toHaveAttribute('open', '');
  expect(new URL(page.url()).pathname).toBe('/portfolio/');
  expect(problems.consoleErrors).toEqual([]);
});

test('Every trigger opens the dialog', async ({ page }) => {
  await watchMailtoClicks(page);
  await page.goto('');
  const links = [landingMail(page), roleMail(page), projectMail(page), addressMail(page)];
  for (const link of links) {
    await openFrom(page, link);
    await closeWith(page, 'close');
  }
  let expected = 4;

  if (isPhone()) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await menuButton(page).click();
    const sheet = page.locator('#menu-sheet');
    await expect(sheet).toBeVisible();
    // Watch for the dialog opening while the sheet is still showing.
    await page.evaluate(() => {
      const d = document.getElementById('mail-dialog') as HTMLDialogElement;
      const s = document.getElementById('menu-sheet') as HTMLElement;
      const w = window as unknown as { __sheetHiddenAtOpen: boolean | null };
      w.__sheetHiddenAtOpen = null;
      new MutationObserver(() => {
        if (d.open && w.__sheetHiddenAtOpen === null) w.__sheetHiddenAtOpen = s.hidden === true;
      }).observe(d, { attributes: true, attributeFilter: ['open'] });
    });
    await openFrom(page, sheet.getByRole('link', { name: 'Email me' }));
    expect(
      await page.evaluate(
        () => (window as unknown as { __sheetHiddenAtOpen: boolean | null }).__sheetHiddenAtOpen,
      ),
    ).toBe(true);
    await expect(sheet).toBeHidden();
    await closeWith(page, 'close');
    expected = 5;
  }
  const clicks = await mailClicks(page);
  expect(clicks).toHaveLength(expected);
  for (const c of clicks) expect(c.prevented).toBe(false);
});

test('Subject shown only for subject buttons', async ({ page }) => {
  await watchMailtoClicks(page);
  await page.goto('');
  const text = dialog(page).locator('.hx-modal__text');

  await openFrom(page, roleMail(page));
  expect(norm(await text.textContent())).toBe(`${TEXT} Suggested subject: Full-time role.`);
  await closeWith(page, 'escape');

  await openFrom(page, projectMail(page));
  expect(norm(await text.textContent())).toBe(`${TEXT} Suggested subject: Contract work.`);
  await closeWith(page, 'escape');

  await openFrom(page, landingMail(page));
  expect(norm(await text.textContent())).toBe(TEXT);
  await expect(dialog(page).getByRole('heading', { level: 2 })).toHaveText(TITLE);
  expect(norm(await dialog(page).locator('.hx-copy__value').textContent())).toBe(ADDRESS);
});

test('Focus in, trapped, and back', async ({ page }) => {
  test.skip(isPhone(), 'scenario is at 1440×900');
  await watchMailtoClicks(page);
  await page.goto('');
  const d = dialog(page);
  const copy = d.getByRole('button', { name: 'Copy' });
  const close = d.getByRole('button', { name: 'Close' });

  await landingMail(page).focus();
  await page.keyboard.press('Enter');
  await expect(d).toHaveAttribute('open', '');
  await expect(copy).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(copy).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(d).not.toHaveAttribute('open');
  await expect(landingMail(page)).toBeFocused();
  expect(await mailClicks(page)).toHaveLength(1);
});

test('Backdrop click and scroll lock', async ({ page }) => {
  await watchMailtoClicks(page);
  await page.goto('');
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
  await openFrom(page, landingMail(page));
  const y = await page.evaluate(() => window.scrollY);
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');

  await page.mouse.move(20, 200);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBe(y);

  // Outside the panel: top-left corner of the dimmed overlay.
  await page.mouse.click(8, 8);
  await expect(dialog(page)).not.toHaveAttribute('open');
  // The dialog's close event (which restores the scroll) is dispatched on a later task.
  await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('Phone menu returns focus to the menu button', async ({ page }) => {
  test.skip(!isPhone(), 'scenario is at 390×844');
  await watchMailtoClicks(page);
  await page.goto('');
  await menuButton(page).click();
  await openFrom(page, page.locator('#menu-sheet').getByRole('link', { name: 'Email me' }));
  await closeWith(page, 'close');
  await expect(menuButton(page)).toBeFocused();
  await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#menu-sheet')).toBeHidden();
});

test('Copy from the dialog', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await watchMailtoClicks(page);
  await page.goto('');
  await openFrom(page, landingMail(page));
  const copy = dialog(page).getByRole('button', { name: 'Copy' });
  await copy.click();
  await expect(dialog(page).getByRole('button', { name: 'Copied' })).toBeVisible();
  await expect(dialog(page).getByRole('status')).toHaveText('Copied to your clipboard.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(ADDRESS);
});

test('Desktop panel and phone sheet', async ({ page }) => {
  await watchMailtoClicks(page);
  await page.goto('');
  await openFrom(page, landingMail(page));
  const panel = dialog(page).locator('.hx-modal__panel');
  await waitForTimeBasedAnimations(page);
  const box = await panel.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, bottom: r.bottom, width: r.width };
  });
  const vp = await page.evaluate(() => ({
    // The fixed overlay spans the viewport left of the reserved scrollbar gutter.
    w: (document.getElementById('mail-dialog') as HTMLElement).getBoundingClientRect().width,
    h: window.innerHeight,
  }));

  if (isPhone()) {
    // A bottom sheet: the DS modal keeps a 12px (space-3) inset from the edges.
    expect(vp.h - box.bottom).toBeLessThanOrEqual(12.5);
    expect(box.width).toBeGreaterThan(vp.w - 30);
    for (const name of ['Copy', 'Close']) {
      const b = await dialog(page).getByRole('button', { name }).boundingBox();
      expect(b?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    // Close is stretched across the panel.
    const close = await dialog(page).getByRole('button', { name: 'Close' }).boundingBox();
    // Panel padding 24px and border 1px on each side.
    expect(close?.width ?? 0).toBeGreaterThanOrEqual(box.width - 2 * 25 - 1);
  } else {
    expect(box.width).toBeLessThanOrEqual(520);
    expect(Math.abs(box.left + box.right - vp.w)).toBeLessThanOrEqual(2);
  }
});

test('Mounted at the root, accessible', async ({ page }) => {
  await watchMailtoClicks(page);
  await page.goto('');
  await openFrom(page, roleMail(page));
  expect(await dialog(page).evaluate((d) => d.parentElement === document.body)).toBe(true);
  await expect(page.getByRole('dialog', { name: TITLE })).toBeVisible();
  await expect(dialog(page)).toHaveAttribute('aria-modal', 'true');
  await expect(dialog(page)).toHaveAttribute('aria-labelledby', 'mail-title');
  await expectNoSeriousA11yViolations(page);
});

test('Reduced motion opens without animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await watchMailtoClicks(page);
  await page.goto('');
  await openFrom(page, landingMail(page));
  const running = await dialog(page).evaluate(
    (d) => d.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
  );
  expect(running).toBe(0);
});
