import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

const FAILING_IMPACTS = new Set(['serious', 'critical']);

/** Runs an axe scan of the page and fails on any `serious` or `critical` violation. */
export async function expectNoSeriousA11yViolations(page: Page): Promise<void> {
  // Let finite animations (the landing's load stagger) finish first: mid-fade
  // text would be scanned at partial opacity. Infinite ones (pulse) never end.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Number.POSITIVE_INFINITY)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
  const results = await new AxeBuilder({ page }).analyze();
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
