import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fillSlots, linkText, slotKeys } from '../../scripts/resume/fill-slots';
import { extractFacts, FACT_KEYS, type Facts } from '../../scripts/resume/site-facts';

// The résumé's shared facts, read from the site (RESUME-006 part 2).

const repo = join(import.meta.dirname, '..', '..');
const siteSource = readFileSync(join(repo, 'index.html'), 'utf8');
const template = readFileSync(join(repo, 'resume', 'index.html'), 'utf8');

const LINK_KEYS = new Set(['email', 'linkedin', 'github', 'site']);
const LIST_KEYS = new Set(['job.yester.tags', 'job.coolbet.tags']);

/** A small site page with every key once (`skip` left out, `twice` repeated). */
function siteFixture({ skip, twice }: { skip?: string; twice?: string } = {}): string {
  const elements = FACT_KEYS.filter((k) => k !== skip).map((key) => {
    if (key === 'site')
      return `<link rel="canonical" href="https://example.test/site/" data-cv="site">`;
    if (LINK_KEYS.has(key))
      return `<a href="https://example.test/${key}" data-cv="${key}">${key}</a>`;
    if (key === 'job.yester.tags') {
      return `<ul data-cv="${key}"><li>Vue</li><li>TypeScript</li>\n  <li> Node.js </li><li>Java</li></ul>`;
    }
    if (LIST_KEYS.has(key)) return `<ul data-cv="${key}"><li>A</li><li>B</li></ul>`;
    return `<p>Before. <span data-cv="${key}">  Text   of\n ${key}. </span> After.</p>`;
  });
  if (twice) elements.push(`<a href="mailto:other@example.test" data-cv="${twice}">x</a>`);
  return `<!doctype html><html><head></head><body>${elements.join('\n')}</body></html>`;
}

describe('extractFacts', () => {
  it('Facts extracted: normalised text, hrefs for links, li texts joined for lists', () => {
    const facts = extractFacts(siteFixture());
    expect(Object.keys(facts).sort()).toEqual([...FACT_KEYS].sort());
    expect(facts['job.yester.tags']).toBe('Vue · TypeScript · Node.js · Java');
    expect(facts.email).toBe('https://example.test/email');
    expect(facts.site).toBe('https://example.test/site/');
    expect(facts['job.coolbet.dates']).toBe('Text of job.coolbet.dates.');
  });

  it('Facts extracted from the site itself', () => {
    const facts = extractFacts(siteSource);
    expect(facts).toMatchObject({
      email: 'mailto:refrosjob@gmail.com',
      linkedin: 'https://www.linkedin.com/in/robert-efros-67ab95217',
      github: 'https://github.com/RefrosJob',
      site: 'https://refrosjob.github.io/portfolio/',
      'role.1': 'Full-stack engineer, frontend-leaning',
      'role.2': 'specialising in React, TypeScript and Node',
      based: 'Based in Tallinn; open to hybrid or remote.',
      'job.yester.dates': 'Aug 2026 → Dec 2026',
      'job.yester.place': 'Tallinn',
      'job.yester.tags': 'Vue · TypeScript · Node.js · Java',
      'job.coolbet.tags': 'TypeScript · Node.js · React · PostgreSQL · HTML / CSS',
      'edu.tartu.name': 'Computer Science',
      'edu.tartu.detail': 'Development of Information Systems',
      'edu.tartu.school': 'University of Tartu',
      'edu.tthk.detail': 'vocational',
      'edu.tthk.school': 'Tallinna Tööstushariduskeskus',
      languages: 'Russian C2 · English C1 · Estonian B2',
      'reference.quote': 'Robert is a strong systems thinker with excellent debugging instincts.',
      'reference.name': 'Martin Bullman',
      'reference.role': 'CTO, Yester',
    });
  });

  it('Missing or duplicate key fails, naming the key', () => {
    expect(() => extractFacts(siteFixture({ skip: 'job.coolbet.dates' }))).toThrow(
      /missing on the site: job\.coolbet\.dates/,
    );
    expect(() => extractFacts(siteFixture({ twice: 'email' }))).toThrow(
      /more than one site element: email/,
    );
  });

  it('an empty or unknown key fails, naming the key', () => {
    const empty = siteFixture().replace(/(data-cv="based">)[^<]*/, '$1  ');
    expect(() => extractFacts(empty)).toThrow(/empty on the site: based/);
    const unknown = siteFixture().replace('</body>', '<p data-cv="phone">1</p></body>');
    expect(() => extractFacts(unknown)).toThrow(/not résumé keys: phone/);
  });
});

describe('fillSlots', () => {
  const facts = extractFacts(siteSource);

  it('the print page has exactly one slot per key', () => {
    expect([...slotKeys(template)].sort()).toEqual([...FACT_KEYS].sort());
  });

  it('fills links, unwraps marker spans and fills other elements', () => {
    const html = fillSlots(template, facts);
    expect(html).toContain(
      '<a data-cv="linkedin" href="https://www.linkedin.com/in/robert-efros-67ab95217">linkedin.com/in/robert-efros-67ab95217</a>',
    );
    expect(html).toContain(
      '<h3 class="hx-cv__title">Full-Stack Engineer <span>· Yester</span></h3>',
    );
    expect(html).toContain(
      '<p class="hx-cv__tags" data-cv="job.yester.tags">Vue · TypeScript · Node.js · Java</p>',
    );
    expect(html).not.toMatch(/<span data-cv=/);
  });

  it('link text drops the scheme, www. and the trailing slash', () => {
    expect(linkText('mailto:refrosjob@gmail.com')).toBe('refrosjob@gmail.com');
    expect(linkText('https://www.linkedin.com/in/x')).toBe('linkedin.com/in/x');
    expect(linkText('https://refrosjob.github.io/portfolio/')).toBe(
      'refrosjob.github.io/portfolio',
    );
  });

  it('a slot without a fact or a fact without a slot fails, naming the key', () => {
    const extra = template.replace('</body>', '<p data-cv="phone"></p></body>');
    expect(() => fillSlots(extra, facts)).toThrow(/no site fact for: phone/);
    const lacking = template.replace('<dd data-cv="languages"></dd>', '<dd></dd>');
    expect(() => fillSlots(lacking, facts)).toThrow(/fact without a slot: languages/);
    const { languages: _, ...partial } = facts;
    expect(() => fillSlots(template, partial as Facts)).toThrow(/no site fact for: languages/);
  });
});
