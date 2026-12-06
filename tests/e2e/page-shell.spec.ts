import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';
import { NAV_HEIGHT, SECTIONS } from './support/page-shell';

// Runs in both Playwright projects: desktop (1440×900) and phone (390×844).

const ALL_IDS = ['top', ...SECTIONS.map((s) => s.id)];

test('Sections in order with exact headings', async ({ page }) => {
  await page.goto('');

  const h1 = page.locator('h1');
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText('Robert Efros');
  await expect(page.locator('#top')).toHaveAttribute('aria-labelledby', 'landing-name');
  await expect(page.locator('#landing-name')).toHaveJSProperty('tagName', 'H1');

  const sections = await page.evaluate(() =>
    Array.from(document.querySelectorAll('main > section'), (s) => {
      const labelledBy = s.getAttribute('aria-labelledby') ?? '';
      const heading = document.getElementById(labelledBy);
      return {
        id: s.id,
        headingTag: heading?.tagName ?? null,
        headingText: heading?.textContent ?? null,
        headingInside: heading ? s.contains(heading) : false,
        label: s.querySelector('.hx-section-header > .hx-label')?.textContent ?? null,
        firstHeaderChild:
          s.querySelector('.hx-section-header')?.firstElementChild?.className ?? null,
      };
    }),
  );

  expect(sections.map((s) => s.id)).toEqual(ALL_IDS);
  for (const [i, expected] of SECTIONS.entries()) {
    const actual = sections[i + 1];
    expect(actual.headingTag, `${expected.id} heading`).toBe('H2');
    expect(actual.headingInside, `${expected.id} heading is inside it`).toBe(true);
    expect(actual.headingText, `${expected.id} h2`).toBe(expected.h2);
    expect(actual.label, `${expected.id} label`).toBe(expected.label);
    expect(actual.firstHeaderChild, `${expected.id} header opens with the label`).toBe('hx-label');
  }
  await expect(page.locator(`#${SECTIONS[0].titleId}`)).toHaveText(SECTIONS[0].h2);
});

test('Sections are in the main document', async ({ page }) => {
  await page.goto('');
  const result = await page.evaluate((ids) => {
    const found = ids.map((id) => document.getElementById(id));
    const inOrder = found.every(
      (el, i) =>
        el !== null &&
        (i === 0 ||
          (found[i - 1] as Element).compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING),
    );
    const inShadow = found.some((el) => el !== null && el.getRootNode() !== document);
    const shadowHosts = Array.from(document.querySelectorAll('*')).filter(
      (n) => n.shadowRoot,
    ).length;
    return {
      missing: ids.filter((_, i) => found[i] === null),
      inOrder,
      inShadow,
      shadowHosts,
      iframes: document.querySelectorAll('iframe').length,
      framed: window.self !== window.top,
    };
  }, ALL_IDS);

  expect(result.missing).toEqual([]);
  expect(result.inOrder).toBe(true);
  expect(result.inShadow).toBe(false);
  expect(result.shadowHosts).toBe(0);
  expect(result.iframes).toBe(0);
  expect(result.framed).toBe(false);
});

test('Nav stays on top while scrolling', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'scenario is at 1440×900');
  await page.goto('');
  const nav = page.getByRole('navigation', { name: 'Sections' });
  await expect(nav).toBeVisible();

  await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  const state = await nav.evaluate((el) => {
    const r = el.getBoundingClientRect();
    // What is drawn at the nav's centre-left must be the nav (or inside it).
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { top: r.top, height: r.height, onTop: hit !== null && el.contains(hit) };
  });
  expect(state.top).toBe(0);
  expect(state.height).toBe(NAV_HEIGHT);
  expect(state.onTop).toBe(true);
});

test('Desktop links', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'scenario is at 1440×900');
  await page.goto('');
  const nav = page.getByRole('navigation', { name: 'Sections' });

  const brand = nav.locator('a.hx-nav__brand');
  await expect(brand).toBeVisible();
  await expect(brand).toHaveText('robert.efros');
  await expect(brand).toHaveAttribute('href', '#top');
  await expect(brand.locator('.hx-nav__mark')).toBeVisible();

  const links = nav.locator('.hx-nav__links a');
  await expect(links).toHaveText(SECTIONS.map((s) => s.nav));
  for (const [i, s] of SECTIONS.entries()) {
    await expect(links.nth(i)).toBeVisible();
    await expect(links.nth(i)).toHaveAttribute('href', `#${s.id}`);
  }
});

test('Links hidden on phones', async ({ page }) => {
  test.skip(test.info().project.name !== 'phone', 'scenario is at 390×844');
  await page.goto('');
  const nav = page.getByRole('navigation', { name: 'Sections' });
  await expect(nav.locator('a.hx-nav__brand')).toBeVisible();

  const links = nav.locator('.hx-nav__links a');
  await expect(links).toHaveCount(SECTIONS.length);
  for (let i = 0; i < SECTIONS.length; i++) {
    await expect(links.nth(i)).toBeHidden();
  }
});

test('Footer content', async ({ page }) => {
  await page.goto('');
  const footer = page.locator('#contact footer');
  await expect(footer).toHaveCount(1);

  const isLast = await footer.evaluate((el) => {
    const section = el.closest('section');
    let last: Element | null = section;
    while (last?.lastElementChild) {
      if (last.lastElementChild === el) return true;
      last = last.lastElementChild;
    }
    return false;
  });
  expect(isLast, 'footer is the last element of Contact').toBe(true);

  await expect(footer.locator('span')).toHaveText('Robert Efros · Tallinn · 2026');
  const back = footer.getByRole('link');
  await expect(back).toHaveCount(1);
  await expect(back).toHaveText('Back to top ↑');
  await expect(back).toHaveAttribute('href', '#top');

  // Side by side above 720px, stacked at 720px and less.
  const direction = await footer.evaluate((el) => getComputedStyle(el).flexDirection);
  expect(direction).toBe(test.info().project.name === 'phone' ? 'column' : 'row');
});

test('Tab order and focus ring', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'scenario is at 1440×900');
  await page.goto('');
  const expected = [
    { text: 'robert.efros', href: '#top' },
    ...SECTIONS.map((s) => ({ text: s.nav, href: `#${s.id}` })),
  ];

  for (const link of expected) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const style = getComputedStyle(el);
      return {
        text: el.textContent,
        href: el.getAttribute('href'),
        focusVisible: el.matches(':focus-visible'),
        outlineStyle: style.outlineStyle,
        outlineWidth: style.outlineWidth,
        outlineColor: style.outlineColor,
      };
    });
    expect(focused.text).toBe(link.text);
    expect(focused.href).toBe(link.href);
    expect(focused.focusVisible).toBe(true);
    expect(focused.outlineStyle).toBe('solid');
    expect(focused.outlineWidth).toBe('2px');
    expect(focused.outlineColor).toBe('rgb(255, 176, 46)');
  }
});

test('Dark colour scheme', async ({ page }) => {
  // Q-039: classic scrollbars and the gutter render dark, also under the email dialog.
  await page.goto('');
  const scheme = () => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  expect(await scheme()).toBe('dark');
  await page.locator('#top a[data-email-trigger]').first().click();
  await expect(page.locator('dialog#mail-dialog')).toHaveAttribute('open', '');
  expect(await scheme()).toBe('dark');
});

test('No horizontal scroll', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'widths are set explicitly; once is enough');
  await page.goto('');
  for (const width of [320, 390, 720, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const size = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
    }));
    expect(size.scrollWidth, `scrollWidth at ${width}px`).toBeLessThanOrEqual(size.viewport);
    expect(size.viewport, `viewport at ${width}px`).toBe(width);
  }
});

test('Accessibility scan of the shell', async ({ page }) => {
  await page.goto('');
  await page.waitForLoadState('networkidle');
  await expectNoSeriousA11yViolations(page);
});
