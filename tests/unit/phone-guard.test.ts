import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { afterEach, describe, expect, it } from 'vitest';
import {
  APPLY_PDF_NAME,
  digitsPattern,
  fileProblems,
  findPhones,
  INTERNATIONAL_PATTERN,
  PUBLIC_PDF,
  pdfTextProblems,
  significantDigits,
  trackedPdfProblems,
  trackedTextFiles,
} from '../../scripts/privacy/phone-guard';

// The phone guard's own behaviour (RESUME-007). Every phone-shaped string is
// built from parts at run time, so this file never trips the repository guard.

const join2 = (...parts: string[]) => parts.join(' ');

describe('findPhones', () => {
  it('Patterns: reports the two international numbers and none of the others', () => {
    // The spec's pattern, after a guard that the + follows no letter or digit.
    expect(INTERNATIONAL_PATTERN.source).toBe(
      String.raw`(?<!\w)\+\d{1,3}[\s-]?\(?\d[\d\s()-]{5,}\d`,
    );
    const first = join2('+372', '5555', '5555');
    const second = join2('+1', '(555)', '010-9999');
    const samples = [
      `call ${first}`,
      second,
      '2019 → 2021',
      'viewBox="0 0 1200 630"',
      'linkedin.com/in/robert-efros-67ab95217',
    ];
    expect(samples.map((s) => findPhones(s))).toEqual([[first], [second], [], [], []]);
    // CSS unicode-range code points are not phone numbers.
    expect(findPhones('unicode-range: U+0152-0153, U+2000-206F;')).toEqual([]);
  });
});

describe('the exact-digits check', () => {
  const decoy = join2('+000', '1234', '5678');

  it('takes the digits after the country code', () => {
    expect(significantDigits(decoy)).toBe('12345678');
    expect(significantDigits(['+000', '1234-5678'].join('-'))).toBe('12345678');
    expect(digitsPattern(decoy).test('x 12.34.56.78 y')).toBe(true);
    expect(digitsPattern(decoy).test('1234 5679')).toBe(false);
  });

  let repo: string | undefined;
  afterEach(() => {
    if (repo) rmSync(repo, { recursive: true, force: true });
    repo = undefined;
  });

  /** A throwaway git repository with one tracked file; never this repository's index. */
  function tempRepo(path: string, text: string | Uint8Array): string {
    repo = mkdtempSync(join(tmpdir(), 'phone-guard-'));
    spawnSync('git', ['init', '-q'], { cwd: repo });
    writeFileSync(join(repo, 'clean.txt'), 'nothing here');
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
    writeFileSync(join(repo, 'package-lock.json'), `"integrity": "${'1234-5678'}"`);
    const added = spawnSync('git', ['add', '.'], { cwd: repo });
    expect(added.status).toBe(0);
    return repo;
  }

  it.each([
    ['1234-5678', 'notes/dashes.md'],
    ['(1234) 5678', 'openspec/parens.md'],
  ])('Private number in another format: %s in a tracked file fails, naming it', (text, path) => {
    const dir = tempRepo(path, `phone: ${text}`);
    const files = trackedTextFiles(dir);
    expect(files.map((f) => f.path).sort()).toEqual(['clean.txt', path].sort());
    expect(fileProblems(files)).toEqual([]);
    expect(fileProblems(files, decoy)).toEqual([`${path}: contains the private phone's digits`]);
  });

  it('an international number in a tracked file fails, except under openspec/', () => {
    const number = join2('+000', '9999', '9999');
    expect(fileProblems([{ path: 'src/a.ts', text: `tel ${number}` }])).toEqual([
      `src/a.ts: international phone number ${number}`,
    ]);
    expect(fileProblems([{ path: 'openspec/specs/x.md', text: `tel ${number}` }])).toEqual([]);
  });

  it('Private number in the public PDF text: fails, naming the public PDF', () => {
    const sample = `Robert Efros Tallinn, Estonia ${join2('12', '34', '56', '78')} refrosjob@gmail.com`;
    const problems = pdfTextProblems(PUBLIC_PDF, sample, decoy);
    expect(problems).toContain(`${PUBLIC_PDF}: contains the private phone's digits`);
    expect(problems.every((p) => p.startsWith(`${PUBLIC_PDF}:`))).toBe(true);
    expect(pdfTextProblems(PUBLIC_PDF, 'Robert Efros 2019 → 2021', decoy)).toEqual([]);
  });

  it('a phone-like number in the public PDF text fails without a private file', () => {
    const number = join2('5555', '5555');
    expect(pdfTextProblems(PUBLIC_PDF, `call ${number}`)).toEqual([
      `${PUBLIC_PDF}: phone-like number ${number}`,
    ]);
  });

  /** A one-page PDF holding the text, made at run time. */
  async function pdfWith(text: string): Promise<Uint8Array> {
    const doc = await PDFDocument.create();
    doc.addPage([400, 200]).drawText(text, { x: 20, y: 100, size: 12 });
    return doc.save();
  }

  it('Private number in a tracked PDF: an international number fails, naming the PDF', async () => {
    const dir = tempRepo('public/x.pdf', await pdfWith(`call ${decoy}`));
    const problems = await trackedPdfProblems(dir);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.every((p) => p.startsWith('public/x.pdf: phone-like number'))).toBe(true);
    // The binary PDF is not a text file: only trackedPdfProblems sees it.
    expect(trackedTextFiles(dir).map((f) => f.path)).not.toContain('public/x.pdf');
  });

  it('Private number in another format in a tracked PDF: fails on the exact digits', async () => {
    const dir = tempRepo('docs/cv.PDF', await pdfWith('ref 1234-5678'));
    expect(await trackedPdfProblems(dir, decoy)).toContain(
      "docs/cv.PDF: contains the private phone's digits",
    );
  });

  it('a clean tracked PDF passes', async () => {
    const dir = tempRepo('public/clean.pdf', await pdfWith('Robert Efros, Tallinn'));
    expect(await trackedPdfProblems(dir, decoy)).toEqual([]);
  });

  it('a tracked apply résumé fails whatever it holds', async () => {
    const path = `public/${APPLY_PDF_NAME}`;
    const dir = tempRepo(path, await pdfWith('Robert Efros'));
    expect(await trackedPdfProblems(dir)).toEqual([
      `${path}: the apply résumé (${APPLY_PDF_NAME}) must never be tracked`,
    ]);
  });

  it.each([
    ['binary, no %PDF header', 'junk\u0000\u0001 not a pdf'],
    ['%PDF header, broken body', '%PDF-1.7\n garbage \u0000\u0001'],
  ])('a tracked .pdf that is not a real PDF fails, naming it (%s)', async (_, bytes) => {
    const dir = tempRepo('public/bad.pdf', bytes);
    const problems = await trackedPdfProblems(dir);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/^public\/bad\.pdf: .*can't be/);
  });

  it('a text .pdf stub is left to the text-file check', async () => {
    const dir = tempRepo('fixtures/resume.pdf', 'fixture');
    expect(await trackedPdfProblems(dir)).toEqual([]);
    expect(trackedTextFiles(dir).map((f) => f.path)).toContain('fixtures/resume.pdf');
  });
});
