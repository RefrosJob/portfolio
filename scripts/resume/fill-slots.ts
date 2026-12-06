// Fills the résumé print page's `data-cv` slots with the site's facts
// (site-facts.ts), at build time (vite.resume.config.ts).
//
// - A link slot (`a`) gets the fact as its `href` and, as its text, the href
//   without its scheme, `www.` and trailing `/` (as the design shows it).
// - A `span` whose only attribute is `data-cv` only marks where a fact goes in
//   running text: it is replaced by the fact's text, so the DS rules on spans
//   (`.hx-cv__title span`) never touch it.
// - Any other slot element gets the fact as its text and keeps its attribute.
import { JSDOM } from 'jsdom';
import { FACT_KEYS, type Facts } from './site-facts.ts';

/** `https://www.linkedin.com/in/x/` → `linkedin.com/in/x`; `mailto:a@b` → `a@b`. */
export function linkText(href: string): string {
  return href
    .replace(/^[a-z][a-z0-9+.-]*:(\/\/)?/i, '')
    .replace(/^www\./, '')
    .replace(/\/$/, '');
}

/** The keys of every slot in the template, in document order. */
export function slotKeys(templateHtml: string): string[] {
  const { document } = new JSDOM(templateHtml).window;
  return Array.from(
    document.querySelectorAll('[data-cv]'),
    (el) => el.getAttribute('data-cv') ?? '',
  );
}

/**
 * Returns the template with every slot filled. Throws, naming the keys, when a
 * slot has no fact, a slot appears twice, or a fact has no slot.
 */
export function fillSlots(templateHtml: string, facts: Facts): string {
  const dom = new JSDOM(templateHtml);
  const { document } = dom.window;
  const slots = Array.from(document.querySelectorAll('[data-cv]'));
  const keys = slots.map((el) => el.getAttribute('data-cv') ?? '');

  const problems: string[] = [];
  const unknown = keys.filter((k) => !(k in facts));
  if (unknown.length) problems.push(`no site fact for: ${unknown.join(', ')}`);
  const twice = keys.filter((k, i) => keys.indexOf(k) !== i);
  if (twice.length) problems.push(`slot used twice: ${[...new Set(twice)].join(', ')}`);
  const unused = FACT_KEYS.filter((k) => !keys.includes(k));
  if (unused.length) problems.push(`fact without a slot: ${unused.join(', ')}`);
  if (problems.length) throw new Error(`Résumé print page slots: ${problems.join('; ')}`);

  for (const el of slots) {
    const value = facts[el.getAttribute('data-cv') as keyof Facts];
    if (el.localName === 'a') {
      el.setAttribute('href', value);
      el.textContent = linkText(value);
    } else if (el.localName === 'span' && el.attributes.length === 1) {
      el.replaceWith(document.createTextNode(value));
    } else {
      el.textContent = value;
    }
  }
  return dom.serialize();
}
