// The phone privacy guard (RESUME-007, R4): the phone never reaches a tracked
// file or the public PDF. Run by tests/unit/privacy-repo.test.ts in `npm test`,
// so every pull request's CI runs it.
//
// - Tracked files: no international number (`+`, country code, number). A
//   looser pattern would trip on SVG data and version numbers; the résumé
//   writes a phone internationally. `openspec/` is skipped here: its specs
//   quote decoy numbers as test examples.
// - Tracked PDFs (every tracked `.pdf` that starts with `%PDF`, the public
//   résumé included): their extracted text holds no phone-like number at all.
//   A `.pdf` whose text can't be extracted fails (fail closed: a broken PDF, or
//   a binary `.pdf` with no `%PDF` header; a text `.pdf` stub is scanned as a
//   text file), and so does any
//   tracked file named like the apply output (`Robert-Efros-Resume.pdf`),
//   whatever it holds. Other binary files (images, fonts) are skipped, on
//   purpose: they carry no text a reader would see.
// - When the private file exists: the phone's significant digits, in any
//   formatting, in no tracked file (openspec/ included) and no tracked PDF's text.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { PHONE_PATTERN, pdfText } from '../resume/pdf-checks.ts';

/**
 * An international phone number: `+`, a 1–3 digit country code, then the
 * number. The `+` follows no letter or digit, so CSS code points such as
 * `U+0152-0153` (unicode-range) are not numbers.
 */
export const INTERNATIONAL_PATTERN = /(?<!\w)\+\d{1,3}[\s-]?\(?\d[\d\s()-]{5,}\d/;

/** The public PDF's looser pattern (the one `resume:pdf` refuses to write). */
export const PDF_PATTERN = PHONE_PATTERN;

export const PUBLIC_PDF = 'public/resume.pdf';

/** The apply résumé's file name (`npm run resume:apply`); never tracked. */
export const APPLY_PDF_NAME = 'Robert-Efros-Resume.pdf';

export type TextFile = { path: string; text: string };

/** Every match of the pattern in the text (default: international numbers). */
export function findPhones(text: string, pattern: RegExp = INTERNATIONAL_PATTERN): string[] {
  const global = new RegExp(
    pattern.source,
    pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`,
  );
  return Array.from(text.matchAll(global), (m) => m[0]);
}

/**
 * The phone's digits after its country code: the country code is the digits
 * between `+` and the first separator (readPrivate requires one there).
 */
export function significantDigits(phone: string): string {
  const match = /^\+\d+[^\d]+(.*)$/.exec(phone.trim());
  if (!match) throw new Error('the phone is not in international form (+<country code> <number>)');
  return match[1].replace(/\D/g, '');
}

/** Matches the significant digits in order, with spaces, dashes, dots or parentheses between them. */
export function digitsPattern(phone: string): RegExp {
  return new RegExp(significantDigits(phone).split('').join('[\\s().-]*'));
}

/** Paths skipped by both checks: content hashes, not content. */
const SKIP_ALWAYS = new Set(['package-lock.json']);
/** Path prefixes skipped by the pattern check only (decoy numbers in specs). */
const SKIP_PATTERN = ['openspec/'];

function isBinary(bytes: Buffer): boolean {
  return bytes.subarray(0, 8192).includes(0);
}

/** The repository's tracked files (`git ls-files`) with their bytes, without package-lock.json. */
function trackedFiles(repo: string): { path: string; bytes: Buffer }[] {
  const listed = spawnSync('git', ['ls-files', '-z'], { cwd: repo, encoding: 'utf8' });
  if (listed.status !== 0) throw new Error(`git ls-files failed in ${repo}: ${listed.stderr}`);
  const files: { path: string; bytes: Buffer }[] = [];
  for (const path of listed.stdout.split('\0')) {
    if (!path || SKIP_ALWAYS.has(path)) continue;
    try {
      files.push({ path, bytes: readFileSync(join(repo, path)) });
    } catch {
      // listed but deleted in the working tree
    }
  }
  return files;
}

/** The repository's tracked text files (`git ls-files`), without binaries and package-lock.json. */
export function trackedTextFiles(repo: string): TextFile[] {
  return trackedFiles(repo)
    .filter(({ bytes }) => !isBinary(bytes))
    .map(({ path, bytes }) => ({ path, text: bytes.toString('utf8') }));
}

/** Problems in tracked files, each naming the file (empty when clean). */
export function fileProblems(files: TextFile[], phone: string | null = null): string[] {
  const problems: string[] = [];
  const digits = phone ? digitsPattern(phone) : null;
  for (const { path, text } of files) {
    if (!SKIP_PATTERN.some((prefix) => path.startsWith(prefix))) {
      const found = findPhones(text);
      if (found.length) {
        problems.push(`${path}: international phone number ${found.join(', ')}`);
      }
    }
    if (digits?.test(text)) problems.push(`${path}: contains the private phone's digits`);
  }
  return problems;
}

/** Problems in a PDF's text, naming the PDF at `path` (empty when clean). */
export function pdfTextProblems(path: string, text: string, phone: string | null = null): string[] {
  const problems: string[] = [];
  const found = findPhones(text, PDF_PATTERN);
  if (found.length) problems.push(`${path}: phone-like number ${found.join(', ')}`);
  if (phone && digitsPattern(phone).test(text)) {
    problems.push(`${path}: contains the private phone's digits`);
  }
  return problems;
}

/**
 * Problems in the repository's tracked PDFs, each naming the file (empty when
 * clean): the text of every tracked `.pdf` starting with `%PDF` is checked
 * with pdfTextProblems; a `.pdf` whose text can't be extracted (a broken PDF,
 * or a binary one with no `%PDF` header), and any file named like the apply
 * output, is a problem on its own.
 */
export async function trackedPdfProblems(
  repo: string,
  phone: string | null = null,
): Promise<string[]> {
  const problems: string[] = [];
  for (const { path, bytes } of trackedFiles(repo)) {
    if (basename(path) === APPLY_PDF_NAME) {
      problems.push(`${path}: the apply résumé (${APPLY_PDF_NAME}) must never be tracked`);
    }
    if (!path.toLowerCase().endsWith('.pdf')) continue;
    if (bytes.subarray(0, 4).toString('latin1') !== '%PDF') {
      // A text stub (a test fixture) is scanned by fileProblems; a binary
      // file whose text can't be checked fails closed.
      if (isBinary(bytes)) {
        problems.push(`${path}: binary but not a PDF (no %PDF header); its text can't be checked`);
      }
      continue;
    }
    let text: string;
    try {
      text = await pdfText(new Uint8Array(bytes));
    } catch (error) {
      problems.push(`${path}: its text can't be extracted (${(error as Error).message})`);
      continue;
    }
    problems.push(...pdfTextProblems(path, text, phone));
  }
  return problems;
}
