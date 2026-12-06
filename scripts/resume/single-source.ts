// The "no second copy" check: text that only the résumé has must not also be on
// the site (it should then be a data-cv slot). Used by
// tests/unit/resume-single-source.test.ts and tests/e2e/resume-page.spec.ts.
import { JSDOM } from 'jsdom';
import { normalise } from './site-facts.ts';

/** Fragments shorter than this are labels and separators, not sentences. */
export const MIN_LENGTH = 20;

const BLOCKS = new Set([
  'article',
  'dd',
  'div',
  'dl',
  'dt',
  'h1',
  'h2',
  'h3',
  'header',
  'li',
  'p',
  'section',
  'ul',
]);

/**
 * The template's text outside its slots, as sentences and list items of at
 * least MIN_LENGTH characters. A slot, a block boundary, a `br` and a ` · `
 * list separator each end a fragment; fragments are then split into sentences.
 */
export function resumeOnlyText(templateHtml: string): string[] {
  const { document } = new JSDOM(templateHtml).window;
  const body = document.body;
  for (const el of Array.from(body.querySelectorAll('[data-cv], br'))) {
    el.replaceWith(document.createTextNode('\n'));
  }
  for (const el of Array.from(body.querySelectorAll('*'))) {
    if (!BLOCKS.has(el.localName)) continue;
    el.before(document.createTextNode('\n'));
    el.after(document.createTextNode('\n'));
  }
  return (body.textContent ?? '')
    .split(/\n| · /)
    .flatMap((fragment) => normalise(fragment).split(/(?<=[.!?])\s+/))
    .map(normalise)
    .filter((s) => s.length >= MIN_LENGTH);
}

/** The site's visible text (body), whitespace normalised. */
export function siteText(siteHtml: string): string {
  return normalise(new JSDOM(siteHtml).window.document.body.textContent ?? '');
}

/** Every résumé-only sentence or list item that also appears in the site's text. */
export function duplicatedSentences(templateHtml: string, siteHtml: string): string[] {
  const site = siteText(siteHtml);
  return resumeOnlyText(templateHtml).filter((s) => site.includes(s));
}
