import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  AUTHOR,
  fontCount,
  fontsNotEmbedded,
  HEADINGS,
  linkTargets,
  noPhone,
  PHONE_PATTERN,
  pageInfo,
  pageProblems,
  pdfProblems,
  pdfText,
  phoneNumbers,
  REQUIRED_LINKS,
  readingOrderProblems,
  TITLE,
} from '../../scripts/resume/pdf-checks';

// The committed public résumé PDF (RESUME-006 part 3). Reads public/resume.pdf,
// so it needs no browser; `npm run resume:pdf` regenerates it.

const file = join(import.meta.dirname, '..', '..', 'public', 'resume.pdf');
const bytes = new Uint8Array(readFileSync(file));
let pdf: PDFDocument;
let text: string;

beforeAll(async () => {
  pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  text = await pdfText(bytes);
});

describe('public/resume.pdf', () => {
  it('Page size and count: one page of 595 × 842 pt (±1)', () => {
    const info = pageInfo(pdf);
    expect(info.count).toBe(1);
    expect(Math.abs(info.sizes[0].width - 595)).toBeLessThanOrEqual(1);
    expect(Math.abs(info.sizes[0].height - 842)).toBeLessThanOrEqual(1);
    expect(pageProblems(info)).toEqual([]);
  });

  it('Reading order: name first, headings in order, each job title before its bullets', () => {
    const compact = text.replace(/\s+/g, '');
    expect(compact.startsWith('RobertEfros')).toBe(true);
    const upper = compact.toUpperCase();
    const positions = HEADINGS.map((h) => upper.indexOf(h.toUpperCase()));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    expect(readingOrderProblems(text)).toEqual([]);
    // Selectable text, not an image of text: the bullets come back word for word.
    expect(text).toContain('Took US-market betting features from service design to the frontend.');
  });

  it('Fonts embedded: every font has an embedded font file', () => {
    expect(fontCount(pdf)).toBeGreaterThan(0);
    expect(fontsNotEmbedded(pdf)).toEqual([]);
  });

  it('Links: the email, LinkedIn, GitHub and the site', () => {
    const targets = linkTargets(pdf);
    for (const link of REQUIRED_LINKS) expect(targets).toContain(link);
  });

  it('Metadata: title and author', () => {
    expect(pdf.getTitle()).toBe(TITLE);
    expect(TITLE).toBe('Robert Efros · Résumé');
    expect(pdf.getAuthor()).toBe(AUTHOR);
    expect(AUTHOR).toBe('Robert Efros');
  });

  it('No phone in the public PDF', () => {
    expect(PHONE_PATTERN.source).toBe(String.raw`\+?\d[\d\s-]{6,}\d`);
    expect(text).not.toMatch(PHONE_PATTERN);
    expect(() => noPhone(text)).not.toThrow();
  });

  it('passes every check resume:pdf runs before writing', async () => {
    expect(await pdfProblems(pdf, bytes)).toEqual([]);
  });
});

describe('the checks fail where they should', () => {
  it('Phone refuses the write: a phone-like number in the text fails noPhone', () => {
    // Built at run time so no phone-like string sits in a tracked file.
    const sample = `Robert Efros ${['+000', '1234', '5678'].join(' ')} refrosjob@gmail.com`;
    expect(phoneNumbers(sample)).toEqual([['+000', '1234', '5678'].join(' ')]);
    expect(() => noPhone(sample)).toThrow(/phone number/);
  });

  it('more than one page fails, saying the résumé is longer than one page', () => {
    const size = { width: 595.28, height: 841.89 };
    expect(pageProblems({ count: 2, sizes: [size, size] })).toEqual([
      'the résumé is longer than one page: the PDF has 2 pages',
    ]);
    expect(pageProblems({ count: 1, sizes: [{ width: 612, height: 792 }] })[0]).toMatch(/not A4/);
  });

  it('a heading out of order or a job title after its bullets fails', () => {
    expect(readingOrderProblems('Robert Efros Experience Profile')).toContain(
      'heading Experience missing or out of order',
    );
    expect(
      readingOrderProblems(
        'Robert Efros Built the Positions module Full-Stack Engineer · Yester',
      ).some((p) => p.includes('Yester')),
    ).toBe(true);
  });
});
