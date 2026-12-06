import type { Locator } from '@playwright/test';
import { AGENTIC_COPY } from './fixtures/copy/agentic-ai';
import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';
import {
  expectNoHorizontalScrollAt320,
  norm,
  revealSection,
  textOf,
  textsOf,
  topsOf,
} from './support/sections';

// Agentic AI (SITE-023 part 6). Desktop (1440×900) and phone (390×844).

const isPhone = () => test.info().project.name === 'phone';

const runningAnimations = (el: Locator) =>
  el.evaluate((node) => node.getAnimations().filter((a) => a.playState === 'running').length);

test('Copy matches the design', async ({ page, problems }) => {
  await page.goto('');
  const s = page.locator('#agentic-ai');
  expect(await textsOf(s.locator('.s-agentic__head .s-prose p'))).toEqual([
    ...AGENTIC_COPY.paragraphs,
  ]);
  expect(await textOf(s.locator('.s-agentic__head .s-agentic__bot .hx-label'))).toBe(
    AGENTIC_COPY.thinking.caption,
  );

  const steps = await s.locator('.hx-flow > .hx-flow__step').evaluateAll((els) =>
    els.map((el) => ({
      no: el.querySelector('.hx-flow__node')?.textContent ?? '',
      name: el.querySelector('.hx-flow__name')?.textContent ?? '',
      what: el.querySelector('.hx-flow__what')?.textContent ?? '',
      gate: el.classList.contains('hx-flow__step--gate'),
    })),
  );
  expect(steps).toHaveLength(6);
  expect(
    steps.map((st) => ({ ...st, no: norm(st.no), name: norm(st.name), what: norm(st.what) })),
  ).toEqual(AGENTIC_COPY.steps.map((st) => ({ ...st })));

  expect(await textsOf(s.locator('.s-flow-cap > span'))).toEqual([
    AGENTIC_COPY.footer,
    AGENTIC_COPY.legend,
  ]);
  expect(await textOf(s.locator('.s-shot-row figcaption'))).toBe(AGENTIC_COPY.screenshot.caption);
  expect(await textOf(s.locator('.s-private .hx-label'))).toBe(AGENTIC_COPY.privateTitle);
  expect(await textOf(s.locator('.s-private p'))).toBe(AGENTIC_COPY.privateText);
  expect(await textOf(s.locator('.s-shot-row .s-agentic__bot .hx-label'))).toBe(
    AGENTIC_COPY.done.caption,
  );
  expect(problems.consoleErrors).toEqual([]);
});

test('Gates are marked', async ({ page }) => {
  await page.goto('');
  const gates = page.locator('#agentic-ai .hx-flow__step--gate');
  await expect(gates).toHaveCount(2);
  expect(await textsOf(gates.locator('.hx-flow__node'))).toEqual(['01', '06']);
  // The gate style shows: a white (ink) node instead of the accent one.
  const fills = await page
    .locator('#agentic-ai .hx-flow__node')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el, '::before').backgroundColor));
  expect(fills[0]).toBe(fills[5]);
  expect(new Set(fills.slice(1, 5)).size).toBe(1);
  expect(fills[0]).not.toBe(fills[1]);
  expect(await textOf(page.locator('#agentic-ai .s-flow-cap span').nth(1))).toBe(
    'white = a decision I make',
  );
});

test('Screenshot shown', async ({ page, problems }) => {
  await page.goto('');
  const img = page.getByAltText(AGENTIC_COPY.screenshot.alt, { exact: true });
  await expect(img).toHaveCount(1);
  await expect(img).toHaveAttribute('loading', 'lazy');
  expect(Number(await img.getAttribute('width'))).toBeGreaterThan(0);
  expect(Number(await img.getAttribute('height'))).toBeGreaterThan(0);
  expect(await img.getAttribute('src')).toMatch(/pipeboard-epics-redacted-[\w-]+\.png$/);

  await revealSection(page, '#agentic-ai .s-shot-row');
  await expect
    .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth))
    .toBeGreaterThan(0);
  expect(problems.failedRequests).toEqual([]);
});

test('Mascots animate', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#agentic-ai');
  const thinking = page.getByRole('img', { name: AGENTIC_COPY.thinking.alt, exact: true });
  const done = page.getByRole('img', { name: AGENTIC_COPY.done.alt, exact: true });
  await expect(thinking).toHaveClass(/hx-mascot--thinking/);
  await expect(done).toHaveClass(/hx-mascot--done/);
  expect(await runningAnimations(thinking)).toBeGreaterThan(0);
  expect(await runningAnimations(done)).toBeGreaterThan(0);
});

test('Mascots under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  const mascots = page.locator('#agentic-ai .hx-mascot');
  await expect(mascots).toHaveCount(2);
  for (const i of [0, 1]) {
    expect(await runningAnimations(mascots.nth(i))).toBe(0);
    // The first frame of the strip.
    expect(await mascots.nth(i).evaluate((el) => getComputedStyle(el).backgroundPositionX)).toBe(
      '0px',
    );
  }
});

test('Flow orientation', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#agentic-ai');
  const tops = await topsOf(page.locator('#agentic-ai .hx-flow__step'));
  expect(tops).toHaveLength(6);
  if (isPhone()) {
    for (let i = 1; i < 6; i++) expect(tops[i]).toBeGreaterThan(tops[i - 1]);
  } else {
    expect(new Set(tops).size).toBe(1);
  }
  await expectNoHorizontalScrollAt320(page);
});

test('Accessibility of the section', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#agentic-ai');
  await expectNoSeriousA11yViolations(page, '#agentic-ai');
});
