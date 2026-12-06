import type { Page } from '@playwright/test';
import { expectNoSeriousA11yViolations } from './support/axe';
import { expect, test } from './support/fixtures';

// Page-wide motion, accessibility and privacy guarantees (SITE-024 part 2).
// Each section spec tests itself; this file checks the finished page as a whole.

const isPhone = () => test.info().project.name === 'phone';

const nextFrames = (page: Page) =>
  page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))),
  );

/** Scrolls to the bottom in viewport-sized steps (so lazy images load), then waits. */
async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const step = window.innerHeight / 2;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    }
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  });
  await nextFrames(page);
}

/** True when a computed transform leaves the element in place (none or identity). */
const IN_PLACE = /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/;

test.describe('Reveals never hide content', () => {
  test('Every block reveals', async ({ page }) => {
    await page.goto('');
    const blocks = await page.evaluate(() =>
      [...document.querySelectorAll('main > section')].map((section) => ({
        id: section.id,
        container: section.querySelector('.hx-container')?.className ?? null,
        stagger: [...section.querySelectorAll('.hx-stagger')].map((el) => el.className),
      })),
    );
    expect(blocks.length).toBe(7);
    for (const block of blocks) {
      if (block.id === 'top') {
        // The landing animates on load with hx-stagger, as in its frame.
        expect(block.container, 'landing container').not.toMatch(/\bhx-reveal\b/);
        expect(block.stagger, 'landing stagger groups').toEqual([
          's-landing__main hx-stagger',
          's-facts hx-stagger',
        ]);
      } else {
        expect(block.container, `#${block.id} content container`).toMatch(/\bhx-reveal\b/);
      }
    }
  });

  test('Reveals end visible', async ({ page }) => {
    await page.goto('');
    const count = await page.locator('.hx-reveal').count();
    expect(count).toBe(6);
    for (let i = 0; i < count; i++) {
      await page.evaluate((n) => {
        document.querySelectorAll('.hx-reveal')[n]?.scrollIntoView({
          block: 'start',
          behavior: 'instant',
        });
      }, i);
      await nextFrames(page);
      const style = await page.evaluate((n) => {
        const el = document.querySelectorAll('.hx-reveal')[n] as Element;
        const cs = getComputedStyle(el);
        return { id: el.closest('section')?.id, opacity: cs.opacity, transform: cs.transform };
      }, i);
      expect(style.opacity, `#${style.id} opacity`).toBe('1');
      expect(style.transform, `#${style.id} transform`).toMatch(IN_PLACE);
    }
  });

  test('Visible without the animation', async ({ page }) => {
    await page.goto('');
    await page.addStyleTag({ content: '.hx-reveal { animation: none !important; }' });
    await nextFrames(page);
    const styles = await page.evaluate(() =>
      [...document.querySelectorAll('.hx-reveal')].map((el) => {
        const cs = getComputedStyle(el);
        return { id: el.closest('section')?.id, opacity: cs.opacity, transform: cs.transform };
      }),
    );
    expect(styles.length).toBe(6);
    for (const s of styles) {
      expect(s.opacity, `#${s.id} opacity`).toBe('1');
      expect(s.transform, `#${s.id} transform`).toMatch(IN_PLACE);
    }
  });
});

test('No running animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await scrollThrough(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await nextFrames(page);
  const landing = await page.locator('#top').boundingBox();
  if (!landing) throw new Error('#top has no box');
  await page.mouse.move(landing.x + 20, landing.y + 20);
  await page.mouse.move(landing.x + landing.width - 20, landing.y + landing.height / 2, {
    steps: 10,
  });
  await nextFrames(page);
  const running = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.playState === 'running')
      .map((a) => {
        const target = (a.effect as KeyframeEffect | null)?.target;
        const name = (a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty;
        return `${name} on ${target?.className ?? target?.tagName ?? '?'}`;
      }),
  );
  expect(running).toEqual([]);
});

test('Full-page axe', async ({ page }) => {
  await page.goto('');
  await scrollThrough(page);
  await expectNoSeriousA11yViolations(page);
});

test('Keyboard reach', async ({ page }) => {
  test.skip(isPhone(), 'scenario is at 1440×900');
  await page.goto('');
  const expected = await page.evaluate(() =>
    [...document.querySelectorAll('a[href], button')]
      .filter((el) => el.checkVisibility() && el.getBoundingClientRect().width > 0)
      .map((el, i) => {
        el.setAttribute('data-kb', String(i));
        return String(i);
      }),
  );
  expect(expected.length).toBeGreaterThan(10);

  const seen: string[] = [];
  const thin: string[] = [];
  for (let i = 0; i < expected.length + 5; i++) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      return {
        kb: el.getAttribute('data-kb'),
        label: `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 40)}"`,
        outline: cs.outlineStyle === 'none' ? 0 : Number.parseFloat(cs.outlineWidth),
      };
    });
    if (!focused) break;
    if (focused.kb !== null && seen.includes(focused.kb)) break;
    seen.push(focused.kb ?? `unlisted ${focused.label}`);
    if (focused.outline < 2) thin.push(`${focused.label}: ${focused.outline}px`);
  }
  expect(seen, 'every visible link and button focused once, in order').toEqual(expected);
  expect(thin, 'focus outline at least 2px wide').toEqual([]);
});

test('Images described', async ({ page }) => {
  await page.goto('');
  const undescribed = await page.evaluate(() =>
    [...document.querySelectorAll('img, [role="img"]')]
      .filter((el) => {
        if (el.closest('[aria-hidden="true"]')) return false;
        const labelledBy = el.getAttribute('aria-labelledby');
        const name =
          el.getAttribute('aria-label') ||
          (labelledBy && document.getElementById(labelledBy)?.textContent) ||
          (el.tagName === 'IMG' ? el.getAttribute('alt') : '') ||
          el.getAttribute('title') ||
          '';
        return name.trim() === '';
      })
      .map((el) => el.outerHTML.slice(0, 120)),
  );
  expect(await page.locator('img, [role="img"]').count()).toBeGreaterThan(0);
  expect(undescribed).toEqual([]);
});

test('No horizontal scroll anywhere', async ({ page }) => {
  await page.goto('');
  const height = page.viewportSize()?.height ?? 900;
  for (const width of [320, 390, 720, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height });
    await scrollThrough(page);
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth, `no horizontal scroll at ${width}px`).toBeLessThanOrEqual(clientWidth);
  }
});

/**
 * Elements allowed below 44×44 until design answers. Each entry cites its open
 * design question; whoever implements the answer removes the entry.
 */
const TARGET_EXEMPTIONS: { selector: string; question: string }[] = [];

test('Targets are large enough', async ({ page }) => {
  test.skip(!isPhone(), 'scenario is at 390×844');
  await page.goto('');
  const small = await page.evaluate(
    (exempt) =>
      [...document.querySelectorAll('a, button')]
        .filter((el) => el.closest('p') === null && el.checkVisibility())
        .filter((el) => !exempt.some((sel) => el.matches(sel)))
        .map((el) => {
          const r = el.getBoundingClientRect();
          let width = r.width;
          let height = r.height;
          for (const pseudo of ['::before', '::after']) {
            const cs = getComputedStyle(el, pseudo);
            if (cs.content === 'none' || cs.position !== 'absolute' || cs.display === 'none') {
              continue;
            }
            width = Math.max(width, Number.parseFloat(cs.width) || 0);
            height = Math.max(height, Number.parseFloat(cs.height) || 0);
          }
          const text = (el.textContent ?? '').trim().slice(0, 30);
          return {
            label: `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${text}"`,
            width: Math.round(width * 10) / 10,
            height: Math.round(height * 10) / 10,
          };
        })
        .filter((t) => t.width < 44 || t.height < 44)
        .map((t) => `${t.label}: ${t.width}×${t.height}`),
    TARGET_EXEMPTIONS.map((e) => e.selector),
  );
  expect(small, 'hit areas smaller than 44×44px').toEqual([]);
});

type Scope = 'text' | 'visible' | 'href' | 'everything';

/** The privacy patterns (spec: Privacy scan), each with the part of the page it runs on. */
const PRIVACY_PATTERNS: { name: string; scope: Scope; pattern: RegExp }[] = [
  // Phone numbers: 8 or more digits with spaces or dashes; 4-digit years don't match.
  { name: 'phone', scope: 'text', pattern: /\+?\d[\d\s-]{6,}\d/ },
  // Birth dates.
  { name: 'birth date', scope: 'text', pattern: /\b(born|date of birth|DOB)\b/i },
  // A gender field.
  { name: 'gender', scope: 'text', pattern: /\bgender\b/i },
  // Links to a HouseholdManager repository (the project is private).
  { name: 'HouseholdManager repository', scope: 'href', pattern: /householdmanager/i },
  // Plan-usage figures: a percentage near plan, usage, limit or tokens…
  {
    name: 'usage figure',
    scope: 'text',
    pattern:
      /\d+(\.\d+)?\s*%[^.]{0,40}\b(plan|usage|limit|tokens)\b|\b(plan|usage|limit|tokens)\b[^.]{0,40}\d+(\.\d+)?\s*%/i,
  },
  // …or a token count.
  { name: 'token count', scope: 'text', pattern: /\d[\d,.]*\s*k?\s*tokens\b/i },
  // Bracketed placeholders left in the copy.
  { name: 'placeholder', scope: 'visible', pattern: /\[[^\]]+\]/ },
  // Local file paths and pipeline internals.
  {
    name: 'local path',
    scope: 'everything',
    pattern: /\/home\/|\/mnt\/|~\/\.config|C:\\Users|herdr|\.claude\//,
  },
];

type Corpus = Record<Scope, string>;

/** Collects the scan scopes from the rendered page. */
function pageCorpus(page: Page): Promise<Corpus> {
  return page.evaluate(() => {
    // biome-ignore lint/performance/useDomNodeTextContent: the scan needs the rendered, visible text
    const visible = document.body.innerText;
    const hrefs = [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
    const attrs = [...document.querySelectorAll('[alt], [aria-label], [title]')].flatMap((el) =>
      ['alt', 'aria-label', 'title'].map((name) => el.getAttribute(name) ?? ''),
    );
    const metas = [...document.querySelectorAll('meta[content]')].map((m) =>
      m.getAttribute('content'),
    );
    const allAttrs = [...document.querySelectorAll('*')].flatMap((el) =>
      [...el.attributes].map((a) => a.value),
    );
    // Values are joined with a "|" line, so two separate numbers (og:image's
    // 1200 and 630) never read as one phone number across the join.
    const join = (parts: (string | null)[]) => parts.join('\n|\n');
    const text = join([visible, ...hrefs, ...attrs, ...metas]);
    return {
      text,
      visible,
      href: join(hrefs),
      everything: join([text, ...allAttrs]),
    };
  });
}

function privacyMatches(corpus: Corpus): string[] {
  return PRIVACY_PATTERNS.flatMap(({ name, scope, pattern }) => {
    const match = corpus[scope].match(pattern);
    return match ? [`${name}: "${match[0]}"`] : [];
  });
}

test.describe('Nothing private is published', () => {
  test('Privacy scan', async ({ page }) => {
    await page.goto('');
    expect(privacyMatches(await pageCorpus(page))).toEqual([]);

    // The scan itself catches a planted number in the footer (built from parts
    // so no phone-shaped string is committed: the repository guard, RESUME-007).
    const planted = ['+372', '5555', '5555'].join(' ');
    await page
      .locator('.s-footer .hx-label')
      .first()
      .evaluate((el, phone) => {
        el.textContent = `Robert Efros · ${phone}`;
      }, planted);
    expect(privacyMatches(await pageCorpus(page))).toEqual([`phone: "${planted}"`]);
  });

  test('Approved copy passes', async ({ page }) => {
    const caption =
      "PipeBoard, the pipeline's dashboard: this very project · usage figures removed";
    await page.goto('');
    await expect(page.locator('#agentic-ai figcaption')).toHaveText(caption);
    const corpus = { text: caption, visible: caption, href: '', everything: caption };
    expect(privacyMatches(corpus)).toEqual([]);
  });
});
