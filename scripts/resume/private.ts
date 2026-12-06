// The apply résumé's private value: the phone, read from an untracked local
// file (`resume.private.json`, git-ignored; path overridable by
// RESUME_PRIVATE). Only the apply variant reads it; the public build never
// does (variant.ts).
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

type Env = Record<string, string | undefined>;

const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const PRIVATE_FILE = 'resume.private.json';

/** The private file's path: RESUME_PRIVATE when set, else resume.private.json in the repo. */
export function privatePath(env: Env = process.env): string {
  const value = env.RESUME_PRIVATE;
  return value ? resolve(value) : join(repo, PRIVATE_FILE);
}

/**
 * International form: `+`, a 1–3 digit country code, a space or dash, then the
 * number (digits, spaces, dashes, parentheses).
 */
const INTERNATIONAL = /^\+\d{1,3}[ -][\d ()-]*\d$/;

const SHAPE = '{ "phone": "…" } with the phone in international form, "+<country code> <number>"';

/**
 * Reads and validates the private file; returns the phone. Throws with a
 * message naming the file and the problem.
 */
export function readPrivate(path: string): string {
  let raw: string;
  try {
    raw = readFileSync(path, 'utf8');
  } catch {
    throw new Error(
      `the apply résumé needs the private file ${path}, holding ${SHAPE}. Create it locally; it is git-ignored and must never be committed.`,
    );
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`the private file ${path} is not valid JSON; it must hold ${SHAPE}.`);
  }
  const phone =
    data && typeof data === 'object' ? (data as Record<string, unknown>).phone : undefined;
  if (typeof phone !== 'string' || phone.trim() === '') {
    throw new Error(`the private file ${path} has no "phone"; it must hold ${SHAPE}.`);
  }
  const value = phone.trim();
  const digits = value.replace(/\D/g, '');
  if (digits.length < 7) {
    throw new Error(
      `the phone in ${path} has ${digits.length} digits; a phone number has at least 7.`,
    );
  }
  if (!INTERNATIONAL.test(value)) {
    throw new Error(
      `the phone in ${path} is not in international form: write "+<country code>", then a space or dash, then the number.`,
    );
  }
  return value;
}
