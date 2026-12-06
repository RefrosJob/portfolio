import { expect, type Locator, type Page } from '@playwright/test';

// Shared helpers for the content-section specs (SITE-023).

/** Collapses runs of whitespace (including &nbsp;) to one space. */
export const norm = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

/** Normalised textContent of one element (DOM text: the DS uppercases labels with CSS). */
export async function textOf(locator: Locator): Promise<string> {
  return norm(await locator.textContent());
}

/** Normalised textContent of every match. */
export async function textsOf(locator: Locator): Promise<string[]> {
  return (await locator.allTextContents()).map(norm);
}

export type Box = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
};

export async function boxOf(locator: Locator): Promise<Box> {
  return locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      left: r.left,
      right: r.right,
      top: r.top,
      bottom: r.bottom,
      width: r.width,
      height: r.height,
    };
  });
}

/** The page-relative top of every match (scroll-independent). */
export async function topsOf(locator: Locator): Promise<number[]> {
  return locator.evaluateAll((els) =>
    els.map((el) => Math.round(el.getBoundingClientRect().top + window.scrollY)),
  );
}

/**
 * Scrolls `selector` to the top of the viewport without smooth scrolling and
 * waits a few frames, so its scroll-driven `.hx-reveal` has run to the end.
 */
export async function revealSection(page: Page, selector: string): Promise<void> {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error(`${sel} not found`);
    el.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, selector);
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))),
  );
  await expect
    .poll(() =>
      page.evaluate((sel) => {
        const reveal = document.querySelector(`${sel} .hx-reveal`) ?? document.querySelector(sel);
        return reveal ? getComputedStyle(reveal).opacity : '0';
      }, selector),
    )
    .toBe('1');
}

/** At 320px wide the document doesn't scroll horizontally. */
export async function expectNoHorizontalScrollAt320(page: Page): Promise<void> {
  const before = page.viewportSize();
  await page.setViewportSize({ width: 320, height: before?.height ?? 844 });
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth, 'no horizontal scroll at 320px').toBeLessThanOrEqual(clientWidth);
  if (before) await page.setViewportSize(before);
}
