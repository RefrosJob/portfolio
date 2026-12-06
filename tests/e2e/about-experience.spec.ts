import { ABOUT_COPY } from './fixtures/copy/about';
import { EDUCATION_HEADING, type EntryCopy, EXPERIENCE_COPY } from './fixtures/copy/experience';
import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';
import {
  boxOf,
  expectNoHorizontalScrollAt320,
  norm,
  revealSection,
  textOf,
  textsOf,
} from './support/sections';

// About and Experience (SITE-023 part 2). Desktop (1440×900) and phone (390×844).

const isPhone = () => test.info().project.name === 'phone';

test('About copy matches the design', async ({ page, problems }) => {
  await page.goto('');
  const about = page.locator('#about');

  const paragraphs = await textsOf(about.locator('.s-prose p'));
  expect(paragraphs).toEqual([...ABOUT_COPY.paragraphs]);
  expect(paragraphs[0]).toMatch(
    /React, TypeScript and Node are my specialty, not my limit: I'm always open to learning new stacks and new kinds of products\.$/,
  );
  expect(paragraphs[1]).toContain('At Yester the frontend was Vue, new to me');
  await expect(about.locator('.s-prose p.s-muted')).toHaveCount(1);

  const quote = about.locator('blockquote.hx-quote');
  expect(await textOf(quote.locator('p'))).toBe(ABOUT_COPY.quote);
  expect(await textOf(quote.locator('footer'))).toBe(ABOUT_COPY.attribution);
  expect(await textOf(quote.locator('cite'))).toBe(ABOUT_COPY.author);

  const meta = await about.locator('.s-meta').evaluateAll((els) =>
    els.map((el) => ({
      title: el.querySelector('.s-meta__title')?.textContent ?? '',
      tags: Array.from(el.querySelectorAll('.hx-tag'), (t) => t.textContent ?? ''),
    })),
  );
  expect(meta.map((m) => ({ title: norm(m.title), tags: m.tags.map(norm) }))).toEqual(
    ABOUT_COPY.meta.map((m) => ({ title: m.title, tags: [...m.tags] })),
  );

  expect(problems.consoleErrors).toEqual([]);
  expect(problems.failedRequests).toEqual([]);
});

test('No private contact details', async ({ page }) => {
  await page.goto('');
  const about = page.locator('#about');
  const text = (await about.textContent()) ?? '';
  expect(text).not.toMatch(/@/);
  expect(text).not.toMatch(/\+?\d[\d\s-]{6,}\d/);
  await expect(about.locator('a')).toHaveCount(0);
});

test('Experience copy matches the design', async ({ page }) => {
  await page.goto('');
  const exp = page.locator('#experience');
  const timelines = exp.locator('ol.hx-timeline');
  await expect(timelines).toHaveCount(2);

  const read = (index: number) =>
    timelines
      .nth(index)
      .locator(':scope > li.hx-entry')
      .evaluateAll((els) =>
        els.map((el) => ({
          meta: el.querySelector('.hx-entry__meta')?.textContent ?? '',
          role: el.querySelector('h3')?.textContent ?? '',
          org: el.querySelector('.hx-entry__org')?.textContent ?? '',
          intro: el.querySelector('.s-entry-note')?.textContent ?? null,
          bullets: Array.from(
            el.querySelectorAll('ul:not(.hx-tags) > li'),
            (li) => li.textContent ?? '',
          ),
          tags: Array.from(el.querySelectorAll('.hx-tag'), (t) => t.textContent ?? ''),
          past: el.classList.contains('hx-entry--past'),
        })),
      );
  const clean = (entries: EntryCopy[]) =>
    entries.map((e) => ({
      ...e,
      meta: norm(e.meta),
      role: norm(e.role),
      org: norm(e.org),
      intro: e.intro === null ? null : norm(e.intro),
      bullets: e.bullets.map(norm),
      tags: e.tags.map(norm),
    }));

  const work = clean(await read(0));
  expect(work).toEqual(EXPERIENCE_COPY.work.map((e) => ({ ...e })));
  expect(work[0].tags).toEqual(['Vue', 'TypeScript', 'Node.js', 'Java']);
  expect(work[0].bullets).toContain(
    'Played a significant role in honing and designing Yester’s agentic AI workflow.',
  );

  // The Education sub-heading sits between the two timelines.
  const sub = exp.locator('h3.s-sub');
  expect(await textOf(sub)).toBe(EDUCATION_HEADING);
  const order = await exp.evaluate((el) =>
    Array.from(el.querySelectorAll('ol.hx-timeline, h3.s-sub'), (n) => n.tagName),
  );
  expect(order).toEqual(['OL', 'H3', 'OL']);
  expect(clean(await read(1))).toEqual(EXPERIENCE_COPY.education.map((e) => ({ ...e })));
});

test('Tags render without list bullets', async ({ page }) => {
  await page.goto('');
  const styles = await page
    .locator('#about .hx-tags > li, #experience .hx-tags > li')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).listStyleType));
  expect(styles.length).toBe(6 + 9);
  for (const s of styles) expect(s).toBe('none');
});

test('Layout at both widths', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#about');
  const prose = await boxOf(page.locator('#about .s-prose'));
  const side = await boxOf(page.locator('#about .s-two > .s-stack'));
  const quote = await boxOf(page.locator('#about .hx-quote'));
  const meta = await boxOf(page.locator('#about .s-meta').first());

  if (isPhone()) {
    // Stacked: the side column (quote first, then tags) below the prose.
    expect(side.top).toBeGreaterThanOrEqual(prose.bottom);
    expect(meta.top).toBeGreaterThanOrEqual(quote.bottom);
  } else {
    expect(side.left).toBeGreaterThan(prose.right);
    expect(Math.abs(side.top - prose.top)).toBeLessThan(2);
  }
  await expectNoHorizontalScrollAt320(page);
});

test('Accessibility of both sections', async ({ page }) => {
  await page.goto('');
  await revealSection(page, '#about');
  await expectNoSeriousA11yViolations(page, '#about');
  await revealSection(page, '#experience');
  await expectNoSeriousA11yViolations(page, '#experience');
});
