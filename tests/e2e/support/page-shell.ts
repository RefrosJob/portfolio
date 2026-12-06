import { expect, type Page } from '@playwright/test';

/** The six sections after the landing, in page order, with the design's copy (rev 6). */
export const SECTIONS = [
  {
    id: 'about',
    titleId: 'about-title',
    nav: 'About',
    label: '01 // About',
    h2: 'Interfaces first, with the whole stack behind them',
  },
  {
    id: 'experience',
    titleId: 'exp-title',
    nav: 'Experience',
    label: '02 // Experience',
    h2: "Where I've built things",
  },
  {
    id: 'projects',
    titleId: 'proj-title',
    nav: 'Projects',
    label: '03 // Projects',
    h2: 'Selected work',
  },
  {
    id: 'agentic-ai',
    titleId: 'ai-title',
    nav: 'Agentic AI',
    label: '04 // Agentic AI',
    h2: 'How I build with agents',
  },
  {
    id: 'gamedev',
    titleId: 'gd-title',
    nav: 'Gamedev',
    label: '05 // Gamedev',
    h2: 'Games, built with agents',
  },
  {
    id: 'contact',
    titleId: 'contact-title',
    nav: 'Contact',
    label: '06 // Contact',
    h2: "Let's build something",
  },
] as const;

export const NAV_HEIGHT = 64;

/** Waits until `scrollY` has stopped changing (smooth scrolling has finished). */
export async function waitForScrollToSettle(page: Page): Promise<void> {
  let last = Number.NaN;
  let stable = 0;
  for (let i = 0; i < 100 && stable < 3; i++) {
    const y = await page.evaluate(() => window.scrollY);
    stable = y === last ? stable + 1 : 0;
    last = y;
    await page.waitForTimeout(50);
  }
}

/** The heading is inside the viewport with its top at or below the 64px nav. */
export async function expectInViewBelowNav(page: Page, selector: string): Promise<void> {
  await waitForScrollToSettle(page);
  const box = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error(`${sel} not found`);
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, viewport: window.innerHeight };
  }, selector);
  expect(box.top, `${selector} top is below the nav`).toBeGreaterThanOrEqual(NAV_HEIGHT);
  expect(box.bottom, `${selector} bottom is inside the viewport`).toBeLessThanOrEqual(box.viewport);
}
