import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

const FAILING_IMPACTS = new Set(['serious', 'critical']);

/**
 * Waits until every finite animation on a document timeline has finished (the
 * landing's load stagger, a dialog's fade): mid-fade text would be scanned at
 * partial opacity. Infinite ones (pulse) never end, and scroll-driven ones
 * (`animation-timeline: view()` on `.hx-reveal`) only finish once their element
 * is scrolled into view, so neither is awaited: the page is scanned as it is.
 */
export async function waitForTimeBasedAnimations(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter(
          (a) =>
            a.timeline instanceof DocumentTimeline &&
            a.effect?.getTiming().iterations !== Number.POSITIVE_INFINITY,
        )
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
}

/**
 * Runs an axe scan of the page (or only of `include`, a CSS selector) and fails
 * on any `serious` or `critical` violation.
 */
export async function expectNoSeriousA11yViolations(page: Page, include?: string): Promise<void> {
  await waitForTimeBasedAnimations(page);
  const builder = new AxeBuilder({ page });
  if (include) builder.include(include);
  const results = await builder.analyze();
  const failing = results.violations.filter((v) => v.impact && FAILING_IMPACTS.has(v.impact));
  const report = failing
    .map(
      (v) =>
        `[${v.impact}] ${v.id}: ${v.help} (${v.helpUrl})\n` +
        v.nodes.map((n) => `    ${n.target.join(' ')}`).join('\n'),
    )
    .join('\n');
  expect(failing, `Serious or critical axe violations:\n${report}`).toEqual([]);
}
