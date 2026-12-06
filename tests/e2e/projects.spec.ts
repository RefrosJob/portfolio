import { PROJECTS_COPY } from './fixtures/copy/projects';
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

// Projects (SITE-023 part 3). Desktop (1440×900) and phone (390×844).

const isPhone = () => test.info().project.name === 'phone';

type CardText = { kicker: string; title: string; text: string; bullets: string[]; tags: string[] };

/** Runs in the page (self-contained): the text of each card. */
const readCards = (els: Element[]): CardText[] =>
  els.map((el) => ({
    kicker: el.querySelector('.hx-case__kicker')?.textContent ?? '',
    title: el.querySelector('h3')?.textContent ?? '',
    text: el.querySelector('p')?.textContent ?? '',
    bullets: Array.from(el.querySelectorAll('ul:not(.hx-tags) > li'), (li) => li.textContent ?? ''),
    tags: Array.from(el.querySelectorAll('.hx-tag'), (t) => t.textContent ?? ''),
  }));

const clean = (c: CardText) => ({
  kicker: norm(c.kicker),
  title: norm(c.title),
  text: norm(c.text),
  bullets: c.bullets.map(norm),
  tags: c.tags.map(norm),
});

test('Case-study copy matches the design', async ({ page, problems }) => {
  await page.goto('');
  const cases = page
    .locator('#projects .s-grid2')
    .first()
    .locator(':scope > .hx-case:not(.s-span)');
  await expect(cases).toHaveCount(2);
  const cards = await cases.evaluateAll(readCards);
  expect(cards.map(clean)).toEqual(
    PROJECTS_COPY.cases.map((c) => ({ ...c, bullets: [...c.bullets], tags: [...c.tags] })),
  );
  expect(cards[0].tags.map(norm)).toEqual(['Vue', 'TypeScript', 'Case study']);
  expect(cards[0].bullets.map(norm)).toContain('In production within two weeks, in Vue, new to me');
  await expect(cases.locator('img')).toHaveCount(0);
  // Only the last tag of each card is the accent tag.
  for (const i of [0, 1]) {
    await expect(cases.nth(i).locator('.hx-tag--accent')).toHaveText(['Case study']);
  }
  expect(problems.consoleErrors).toEqual([]);
});

test('Screens with captions and alt texts', async ({ page, problems }) => {
  await page.goto('');
  const hms = page.locator('#projects .hx-case.s-span');
  expect(await textOf(hms.locator('.hx-case__kicker'))).toBe(PROJECTS_COPY.hms.kicker);
  expect(await textOf(hms.locator('h3'))).toBe(PROJECTS_COPY.hms.title);
  expect(await textsOf(hms.locator('.s-hms > .s-stack > p'))).toEqual([
    PROJECTS_COPY.hms.pitch,
    PROJECTS_COPY.hms.note,
  ]);
  expect(await textsOf(hms.locator('.hx-tag'))).toEqual([...PROJECTS_COPY.hms.tags]);

  const figures = hms.locator('.s-peeks figure.hx-shot');
  await expect(figures).toHaveCount(3);
  expect(await textsOf(figures.locator('figcaption'))).toEqual(
    PROJECTS_COPY.hms.screens.map((s) => s.caption),
  );
  const imgs = figures.locator('img');
  const attrs = await imgs.evaluateAll((els) =>
    els.map((img) => ({
      alt: img.getAttribute('alt'),
      width: img.getAttribute('width'),
      height: img.getAttribute('height'),
      loading: img.getAttribute('loading'),
    })),
  );
  expect(attrs.map((a) => a.alt)).toEqual(PROJECTS_COPY.hms.screens.map((s) => s.alt));
  for (const a of attrs) {
    expect(Number(a.width)).toBeGreaterThan(0);
    expect(Number(a.height)).toBeGreaterThan(0);
    expect(a.loading).toBe('lazy');
  }

  for (let i = 0; i < 3; i++) {
    await imgs.nth(i).scrollIntoViewIfNeeded();
    await expect
      .poll(() => imgs.nth(i).evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
      .toBeGreaterThan(0);
  }
  expect(problems.failedRequests).toEqual([]);
});

test('Nothing private is linked', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('#projects .hx-case.s-span a')).toHaveCount(0);
  const hrefs = await page
    .locator('a[href]')
    .evaluateAll((els) => els.map((a) => a.getAttribute('href') ?? ''));
  for (const href of hrefs) expect(href.toLowerCase()).not.toContain('householdmanager');
});

test('GitHub cards', async ({ page }) => {
  await page.goto('');
  const sub = page.locator('#projects h3.s-sub');
  expect(await textOf(sub)).toBe(PROJECTS_COPY.githubHeading);
  const repos = page.locator('#projects .hx-case.s-repo');
  await expect(repos).toHaveCount(2);

  const cards = await repos.evaluateAll(readCards);
  expect(cards.map(clean).map(({ bullets: _b, ...rest }) => rest)).toEqual(
    PROJECTS_COPY.repos.map((r) => ({ ...r, tags: [...r.tags] })),
  );

  const first = repos.nth(0).locator('a');
  await expect(first).toHaveCount(1);
  expect(await textOf(first)).toBe(PROJECTS_COPY.repoLink.label);
  await expect(first).toHaveAttribute('href', PROJECTS_COPY.repoLink.href);
  expect(await first.getAttribute('target')).toBeNull();

  const second = repos.nth(1);
  await expect(second.locator('a')).toHaveCount(0);
  expect(await second.evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('dashed');
  await expect(second.locator('.hx-tag--accent')).toHaveText(['Soon']);
});

test('Layout at both widths', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#projects');
  const cases = await topsOf(
    page.locator('#projects .s-grid2').first().locator(':scope > .hx-case:not(.s-span)'),
  );
  const screens = await topsOf(page.locator('#projects .s-peeks .hx-shot'));
  const repos = await topsOf(page.locator('#projects .hx-case.s-repo'));

  if (isPhone()) {
    expect(cases[1]).toBeGreaterThan(cases[0]);
    expect(screens[1]).toBeGreaterThan(screens[0]);
    expect(screens[2]).toBeGreaterThan(screens[1]);
    expect(repos[1]).toBeGreaterThan(repos[0]);
  } else {
    expect(cases[1]).toBe(cases[0]);
    expect(new Set(screens).size).toBe(1);
    expect(repos[1]).toBe(repos[0]);
  }
  await expectNoHorizontalScrollAt320(page);
});

test('Accessibility of Projects', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#projects');
  await expectNoSeriousA11yViolations(page, '#projects');
});
