// The facts the résumé shares with the site, read from the built site's HTML
// (dist/index.html). Each fact is on exactly one site element carrying
// `data-cv="<key>"`; the résumé print page has a slot with the same key
// (fill-slots.ts). One content source: the site.
import { JSDOM } from 'jsdom';

/** Every key the site must carry once, as in the change's key table. */
export const FACT_KEYS = [
  'email',
  'linkedin',
  'github',
  'site',
  'role.1',
  'role.2',
  'based',
  'profile.lede',
  'job.yester.title',
  'job.yester.company',
  'job.yester.dates',
  'job.yester.place',
  'job.yester.tags',
  'job.yester.bullet.1',
  'job.yester.bullet.2',
  'job.yester.bullet.3',
  'job.yester.bullet.4',
  'job.yester.bullet.5',
  'job.coolbet.title',
  'job.coolbet.company',
  'job.coolbet.dates',
  'job.coolbet.place',
  'job.coolbet.tags',
  'job.coolbet.bullet.us',
  'job.coolbet.bullet.apps',
  'edu.tartu.name',
  'edu.tartu.detail',
  'edu.tartu.school',
  'edu.tartu.years',
  'edu.tthk.name',
  'edu.tthk.detail',
  'edu.tthk.school',
  'edu.tthk.years',
  'languages',
  'reference.quote',
  'reference.name',
  'reference.role',
] as const;

export type FactKey = (typeof FACT_KEYS)[number];
export type Facts = Record<FactKey, string>;

/** Collapses every run of whitespace (including &nbsp;) to one space and trims. */
export function normalise(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** A link fact (an `a` or `link` element) is its `href`. */
function isLink(el: Element): boolean {
  return el.localName === 'a' || el.localName === 'link';
}

/** A list fact is an element whose children are all `li`: their texts joined with ` · `. */
function listItems(el: Element): Element[] | undefined {
  const children = Array.from(el.children);
  return children.length > 0 && children.every((c) => c.localName === 'li') ? children : undefined;
}

function factValue(el: Element): string {
  if (isLink(el)) return (el.getAttribute('href') ?? '').trim();
  const items = listItems(el);
  if (items) return items.map((li) => normalise(li.textContent ?? '')).join(' · ');
  return normalise(el.textContent ?? '');
}

/**
 * Reads every `data-cv` fact from the site's HTML. Throws, naming the keys, if
 * a key is missing, appears more than once, is empty, or is not a known key.
 */
export function extractFacts(siteHtml: string): Facts {
  const { document } = new JSDOM(siteHtml).window;
  const found = new Map<string, Element[]>();
  for (const el of document.querySelectorAll('[data-cv]')) {
    const key = el.getAttribute('data-cv') ?? '';
    found.set(key, [...(found.get(key) ?? []), el]);
  }

  const known = new Set<string>(FACT_KEYS);
  const problems: string[] = [];
  const missing = FACT_KEYS.filter((k) => !found.has(k));
  if (missing.length) problems.push(`missing on the site: ${missing.join(', ')}`);
  const duplicated = [...found].filter(([, els]) => els.length > 1).map(([k]) => k);
  if (duplicated.length) problems.push(`on more than one site element: ${duplicated.join(', ')}`);
  const unknown = [...found.keys()].filter((k) => !known.has(k));
  if (unknown.length) problems.push(`not résumé keys: ${unknown.join(', ')}`);

  const facts: Partial<Facts> = {};
  const empty: string[] = [];
  for (const key of FACT_KEYS) {
    const el = found.get(key)?.[0];
    if (!el) continue;
    const value = factValue(el);
    if (value === '') empty.push(key);
    facts[key] = value;
  }
  if (empty.length) problems.push(`empty on the site: ${empty.join(', ')}`);

  if (problems.length) {
    throw new Error(`Résumé facts (data-cv) in the site's HTML: ${problems.join('; ')}`);
  }
  return facts as Facts;
}
