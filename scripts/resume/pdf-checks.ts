// Checks on a résumé PDF's bytes: what ATS and readers rely on. Pure (no file
// or network I/O); used by `npm run resume:pdf` before it writes the file and by
// tests/unit/resume-pdf.test.ts on the committed public/resume.pdf.
import {
  PDFArray,
  PDFDict,
  type PDFDocument,
  PDFHexString,
  PDFName,
  type PDFObject,
  PDFRef,
  PDFString,
} from 'pdf-lib';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

/** A4 in PDF points, and how far off a page may be. */
export const A4 = { width: 595, height: 842, tolerance: 1 };

export const TITLE = 'Robert Efros · Résumé';
export const AUTHOR = 'Robert Efros';

/** The link targets every public résumé must carry. */
export const REQUIRED_LINKS = [
  'mailto:refrosjob@gmail.com',
  'https://www.linkedin.com/in/robert-efros-67ab95217',
  'https://github.com/RefrosJob',
  'https://refrosjob.github.io/portfolio/',
] as const;

/** The section headings, in reading order (the PDF prints them uppercase). */
export const HEADINGS = ['Profile', 'Experience', 'Projects', 'Skills', 'Education', 'Reference'];

/** A phone-like number: an optional +, then digits with spaces or dashes, 8+ characters. */
export const PHONE_PATTERN = /\+?\d[\d\s-]{6,}\d/;

export type PageInfo = { count: number; sizes: { width: number; height: number }[] };

export function pageInfo(pdf: PDFDocument): PageInfo {
  const pages = pdf.getPages();
  return { count: pages.length, sizes: pages.map((p) => p.getSize()) };
}

/** Problems with the page count or size (empty when it is one A4 page). */
export function pageProblems(info: PageInfo): string[] {
  const problems: string[] = [];
  if (info.count !== 1) {
    problems.push(`the résumé is longer than one page: the PDF has ${info.count} pages`);
  }
  for (const [i, { width, height }] of info.sizes.entries()) {
    if (Math.abs(width - A4.width) > A4.tolerance || Math.abs(height - A4.height) > A4.tolerance) {
      problems.push(
        `page ${i + 1} is ${width} × ${height} pt, not A4 (${A4.width} × ${A4.height})`,
      );
    }
  }
  return problems;
}

function lookup(pdf: PDFDocument, obj: PDFObject | undefined): PDFObject | undefined {
  return obj instanceof PDFRef ? pdf.context.lookup(obj) : obj;
}

function dictOf(pdf: PDFDocument, obj: PDFObject | undefined): PDFDict | undefined {
  const value = lookup(pdf, obj);
  return value instanceof PDFDict ? value : undefined;
}

/** Every font dictionary reachable from the pages' resources (form XObjects included). */
function fontDicts(pdf: PDFDocument): Map<string, PDFDict> {
  const fonts = new Map<string, PDFDict>();
  const seen = new Set<PDFDict>();
  const visit = (resources: PDFDict | undefined) => {
    if (!resources || seen.has(resources)) return;
    seen.add(resources);
    const fontRes = dictOf(pdf, resources.get(PDFName.of('Font')));
    for (const [name, ref] of fontRes?.entries() ?? []) {
      const font = dictOf(pdf, ref);
      if (font) fonts.set(`${name.asString()}:${ref.toString()}`, font);
    }
    const xobjects = dictOf(pdf, resources.get(PDFName.of('XObject')));
    for (const [, ref] of xobjects?.entries() ?? []) {
      const xobject = lookup(pdf, ref);
      const dict = xobject && 'dict' in xobject ? (xobject.dict as PDFDict) : undefined;
      visit(dictOf(pdf, dict?.get(PDFName.of('Resources'))));
    }
  };
  for (const page of pdf.getPages()) visit(page.node.Resources());
  return fonts;
}

/** The base names of fonts without an embedded font file (empty when all are embedded). */
export function fontsNotEmbedded(pdf: PDFDocument): string[] {
  const missing: string[] = [];
  for (const font of fontDicts(pdf).values()) {
    const subtype = font.get(PDFName.of('Subtype'))?.toString();
    // Type 3 fonts are drawn by their own glyph procedures: nothing to embed.
    if (subtype === '/Type3') continue;
    let described = font;
    if (subtype === '/Type0') {
      const descendants = lookup(pdf, font.get(PDFName.of('DescendantFonts')));
      const first = descendants instanceof PDFArray ? dictOf(pdf, descendants.get(0)) : undefined;
      if (first) described = first;
    }
    const descriptor = dictOf(pdf, described.get(PDFName.of('FontDescriptor')));
    const embedded = ['FontFile', 'FontFile2', 'FontFile3'].some((key) =>
      descriptor?.has(PDFName.of(key)),
    );
    if (!embedded) missing.push(font.get(PDFName.of('BaseFont'))?.toString() ?? '(unnamed font)');
  }
  return missing;
}

export function fontCount(pdf: PDFDocument): number {
  return fontDicts(pdf).size;
}

function decodeText(obj: PDFObject | undefined): string | undefined {
  if (obj instanceof PDFString || obj instanceof PDFHexString) return obj.decodeText();
  return undefined;
}

/** The URI of every link annotation, in page order. */
export function linkTargets(pdf: PDFDocument): string[] {
  const targets: string[] = [];
  for (const page of pdf.getPages()) {
    const annots = lookup(pdf, page.node.get(PDFName.of('Annots')));
    if (!(annots instanceof PDFArray)) continue;
    for (const ref of annots.asArray()) {
      const annot = dictOf(pdf, ref);
      if (annot?.get(PDFName.of('Subtype'))?.toString() !== '/Link') continue;
      const uri = decodeText(dictOf(pdf, annot.get(PDFName.of('A')))?.get(PDFName.of('URI')));
      if (uri) targets.push(uri);
    }
  }
  return targets;
}

export function missingLinks(targets: string[]): string[] {
  return REQUIRED_LINKS.filter((link) => !targets.includes(link));
}

export function metadataProblems(pdf: PDFDocument): string[] {
  const problems: string[] = [];
  if (pdf.getTitle() !== TITLE) problems.push(`title is "${pdf.getTitle()}", not "${TITLE}"`);
  if (pdf.getAuthor() !== AUTHOR) problems.push(`author is "${pdf.getAuthor()}", not "${AUTHOR}"`);
  return problems;
}

/**
 * The PDF's text, in content order, as pdf.js extracts it: runs joined with no
 * separator, a newline where pdf.js marks an end of line. Inter's apostrophe
 * glyph comes back as U+02BC (ʼ); it is given back as the page's U+2019 (’).
 * Letter-spaced text (the headings) comes back with spaces between letters.
 */
export async function pdfText(bytes: Uint8Array): Promise<string> {
  const task = getDocument({
    data: new Uint8Array(bytes),
    useSystemFonts: false,
    disableFontFace: true,
    verbosity: 0,
  });
  const doc = await task.promise;
  try {
    let text = '';
    for (let n = 1; n <= doc.numPages; n++) {
      const content = await (await doc.getPage(n)).getTextContent();
      for (const item of content.items) {
        if (!('str' in item)) continue;
        text += item.str + (item.hasEOL ? '\n' : '');
      }
    }
    return text.replace(/\u02bc/g, '\u2019');
  } finally {
    await task.destroy();
  }
}

/** Where the text strays from the résumé's reading order (empty when it doesn't). */
export function readingOrderProblems(text: string): string[] {
  const problems: string[] = [];
  // Compared without whitespace: pdf.js splits and joins runs (and spaces out
  // the letter-spaced headings) in its own way.
  const compact = (s: string) => s.replace(/\s+/g, '');
  const flat = compact(text);
  if (!flat.startsWith(compact('Robert Efros'))) {
    problems.push('the text does not start with "Robert Efros"');
  }

  const upper = flat.toUpperCase();
  let from = 0;
  for (const heading of HEADINGS) {
    const at = upper.indexOf(heading.toUpperCase(), from);
    if (at === -1) {
      problems.push(`heading ${heading} missing or out of order`);
      continue;
    }
    from = at + heading.length;
  }

  // Each job's title line comes before its first bullet.
  const jobs = [
    { title: 'Full-Stack Engineer · Yester', bullet: 'Built the Positions module' },
    { title: 'Full-Stack Engineer · Coolbet', bullet: 'Built a retail B2B product suite' },
  ];
  for (const { title, bullet } of jobs) {
    const t = flat.indexOf(compact(title));
    const b = flat.indexOf(compact(bullet));
    if (t === -1 || b === -1 || t > b) problems.push(`"${title}" does not come before its bullets`);
  }
  return problems;
}

/** Phone-like numbers in the text (empty when there are none). */
export function phoneNumbers(text: string): string[] {
  return Array.from(text.matchAll(new RegExp(PHONE_PATTERN, 'g')), (m) => m[0]);
}

/** Throws when the text contains a phone-like number: the public PDF never does. */
export function noPhone(text: string): void {
  const found = phoneNumbers(text);
  if (found.length) {
    throw new Error(
      `the public résumé must not contain a phone number, found: ${found.join(', ')}`,
    );
  }
}

/** Every check, for `npm run resume:pdf`: the problems, or an empty list. */
export async function pdfProblems(
  pdf: PDFDocument,
  bytes: Uint8Array,
  { phone = false }: { phone?: boolean } = {},
): Promise<string[]> {
  const text = await pdfText(bytes);
  const problems = [
    ...pageProblems(pageInfo(pdf)),
    ...metadataProblems(pdf),
    ...fontsNotEmbedded(pdf).map((f) => `font ${f} is not embedded`),
    ...missingLinks(linkTargets(pdf)).map((l) => `no link to ${l}`),
    ...readingOrderProblems(text),
  ];
  if (!phone) {
    try {
      noPhone(text);
    } catch (error) {
      problems.push((error as Error).message);
    }
  }
  return problems;
}
