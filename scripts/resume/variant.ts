// The résumé print page's two variants (RESUME design rev 3): *Main* (public,
// no phone) and *Apply* (the phone after the email). RESUME_VARIANT=apply
// selects Apply; anything else is the public page, which never reads the
// private file.
import { JSDOM } from 'jsdom';
import { fillSlots } from './fill-slots.ts';
import { privatePath, readPrivate } from './private.ts';
import { extractFacts } from './site-facts.ts';

type Env = Record<string, string | undefined>;

export type Variant = 'public' | 'apply';

export function resumeVariant(env: Env = process.env): Variant {
  return env.RESUME_VARIANT === 'apply' ? 'apply' : 'public';
}

/** Where `vite build -c vite.resume.config.ts` writes each variant, from the repo. */
export function variantOutDir(variant: Variant): string {
  return variant === 'apply' ? 'build/resume-apply' : 'build/resume';
}

/**
 * Fills (apply: the phone as the slot's `.s-ph` text) or removes (public: the
 * whole item) every `data-cv-private="phone"` element.
 */
export function fillPrivate(html: string, phone: string | null): string {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  for (const item of document.querySelectorAll('[data-cv-private="phone"]')) {
    if (phone === null) {
      item.remove();
      continue;
    }
    const target = item.querySelector('.s-ph') ?? item;
    target.textContent = phone;
    item.removeAttribute('data-cv-private');
  }
  return dom.serialize();
}

/** The print page's HTML for the variant: slots from the site, then the private slot. */
export function renderPrint(
  templateHtml: string,
  siteHtml: string,
  env: Env = process.env,
): string {
  const filled = fillSlots(templateHtml, extractFacts(siteHtml));
  const phone = resumeVariant(env) === 'apply' ? readPrivate(privatePath(env)) : null;
  return fillPrivate(filled, phone);
}
