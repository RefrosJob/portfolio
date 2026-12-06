import type { Page } from '@playwright/test';
import { CONTACT_COPY } from './fixtures/copy/contact';
import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';
import { expectNoHorizontalScrollAt320, norm, revealSection, textOf } from './support/sections';

// Contact (SITE-023 part 4). Desktop (1440×900) and phone (390×844).

const isPhone = () => test.info().project.name === 'phone';

const copyField = (page: Page) => page.locator('#contact .hx-copy--inline');

/** Makes the Clipboard API reject every write, before the page loads. */
async function blockClipboard(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.defineProperty(Clipboard.prototype, 'writeText', {
      configurable: true,
      value: () => Promise.reject(new DOMException('Blocked by test', 'NotAllowedError')),
    });
  });
}

test('Offer copy and links', async ({ page, problems }) => {
  await page.goto('');
  const offers = page.locator('#contact .s-grid2 > .hx-case');
  await expect(offers).toHaveCount(2);
  const cards = await offers.evaluateAll((els) =>
    els.map((el) => {
      const a = el.querySelector('.s-offer-cta a');
      return {
        kicker: el.querySelector('.hx-case__kicker')?.textContent ?? '',
        title: el.querySelector('h3')?.textContent ?? '',
        text: el.querySelector('p')?.textContent ?? '',
        button: { label: a?.textContent ?? '', href: a?.getAttribute('href') ?? '' },
      };
    }),
  );
  expect(
    cards.map((c) => ({
      kicker: norm(c.kicker),
      title: norm(c.title),
      text: norm(c.text),
      button: { label: norm(c.button.label), href: c.button.href },
    })),
  ).toEqual(CONTACT_COPY.offers.map((o) => ({ ...o, button: { ...o.button } })));
  await expect(offers.nth(0).locator('.s-offer-cta a')).toHaveClass('hx-btn');
  await expect(offers.nth(1).locator('.s-offer-cta a')).toHaveClass('hx-btn hx-btn--ghost');

  expect(await textOf(page.locator('#contact .s-direct__label'))).toBe(CONTACT_COPY.directLabel);
  const email = copyField(page).locator('a.s-contact__email');
  expect(await textOf(email)).toBe(CONTACT_COPY.address);
  await expect(email).toHaveAttribute('href', `mailto:${CONTACT_COPY.address}`);
  expect(problems.consoleErrors).toEqual([]);
});

test('Copy succeeds', async ({ page, context }) => {
  test.skip(isPhone(), 'scenario is at 1440×900');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('');
  const field = copyField(page);
  const button = field.getByRole('button');
  // The empty status line is hidden (DS :empty rule), so find it by class.
  const status = field.locator('.hx-copy__status[role="status"]');
  await expect(button).toHaveText(CONTACT_COPY.copyLabel);
  await expect(status).toHaveText('');

  await button.click();
  await expect(button).toHaveText(CONTACT_COPY.copiedLabel);
  await expect(status).toHaveText(CONTACT_COPY.copiedStatus);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(CONTACT_COPY.address);
  // The success colour is the DS one, not the warning colour.
  await expect(status).not.toHaveClass(/hx-copy__status--warn/);

  await page.waitForTimeout(3000);
  await expect(button).toHaveText(CONTACT_COPY.copyLabel, { timeout: 0 });
  await expect(status).toHaveText('', { timeout: 0 });
  await expect(status).toBeHidden();
});

test('Copy blocked', async ({ page }) => {
  await blockClipboard(page);
  await page.goto('');
  const field = copyField(page);
  await field.locator('a').scrollIntoViewIfNeeded();
  await field.getByRole('button').click();
  await expect(field.getByRole('status')).toHaveText(CONTACT_COPY.blockedStatus);
  await expect(field.getByRole('status')).toHaveClass(/hx-copy__status--warn/);
  await expect(field.getByRole('button')).toHaveText(CONTACT_COPY.copyLabel);
});

test('Copy on phones', async ({ page }) => {
  test.skip(!isPhone(), 'scenario is at 390×844');
  await page.goto('');
  await revealSection(page, '#contact');
  const button = copyField(page).getByRole('button');
  await button.scrollIntoViewIfNeeded();
  await expect(button).toBeVisible();
  await expect(button).toBeInViewport();
  const box = await button.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  await expectNoHorizontalScrollAt320(page);
});

test('Profile links', async ({ page }) => {
  await page.goto('');
  const links = page.locator('#contact .s-direct .s-actions a');
  const read = await links.evaluateAll((els) =>
    els.map((a) => ({ label: a.textContent ?? '', href: a.getAttribute('href') ?? '' })),
  );
  expect(read.map((l) => ({ label: norm(l.label), href: l.href }))).toEqual(
    CONTACT_COPY.profiles.map((p) => ({ ...p })),
  );
  await expect(links).toHaveCount(3);
  for (const i of [0, 1, 2]) await expect(links.nth(i)).toHaveClass('hx-btn hx-btn--ghost');
  expect(await links.evaluateAll((els) => els.map((a) => a.getAttribute('target')))).toEqual([
    null,
    null,
    null,
  ]);
});

test('Accessibility of Contact', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#contact');
  await expectNoSeriousA11yViolations(page, '#contact');
});
