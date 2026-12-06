import { expectNoSeriousA11yViolations, waitForTimeBasedAnimations } from './support/axe';
import { expect, test } from './support/fixtures';

// The shared axe helper (SITE-023, shared test support; SITE-007 PR review F1):
// it waits for time-based animations only, never for scroll-driven ones.

const PAGE = (body: string, style: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Axe helper</title><style>${style}</style></head>
<body><main><h1>Axe helper</h1>${body}</main></body></html>`;

test('Scroll-driven animation does not hold the scan', async ({ page }) => {
  await page.setContent(
    PAGE(
      '<div style="height: 3000px">Spacer</div><p class="reveal">Below the fold</p>',
      `@keyframes rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
       .reveal { animation: rise linear both; animation-iteration-count: 1;
         animation-timeline: view(); animation-range: entry 0% entry 200px; }`,
    ),
  );
  const timelines = await page.evaluate(() =>
    document.getAnimations().map((a) => a.timeline?.constructor.name),
  );
  expect(timelines, 'the page has one view-timeline animation').toEqual(['ViewTimeline']);

  const started = Date.now();
  await expectNoSeriousA11yViolations(page);
  expect(Date.now() - started).toBeLessThan(5000);
  expect(await page.evaluate(() => window.scrollY), 'the page was not scrolled').toBe(0);
});

test('Time-based animation is still awaited', async ({ page }) => {
  await page.setContent(
    PAGE(
      '<p class="fade">Fading in</p>',
      `@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
       .fade { animation: fade 600ms linear 1 both; }`,
    ),
  );
  // Restart the animation so it has just begun when the helper is called.
  const started = await page.evaluate(() => {
    const [a] = document.getAnimations();
    a.currentTime = 0;
    return performance.now();
  });

  await waitForTimeBasedAnimations(page);
  const after = await page.evaluate(() => ({
    now: performance.now(),
    state: document.getAnimations()[0]?.playState ?? 'removed',
  }));
  // The scan in expectNoSeriousA11yViolations runs only after this wait returns.
  expect(after.state).toBe('finished');
  expect(after.now - started).toBeGreaterThanOrEqual(550);

  await expectNoSeriousA11yViolations(page);
});
