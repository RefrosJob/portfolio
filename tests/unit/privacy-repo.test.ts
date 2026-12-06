import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { fileProblems, pdfTextProblems, trackedTextFiles } from '../../scripts/privacy/phone-guard';
import { pdfText } from '../../scripts/resume/pdf-checks';
import { privatePath, readPrivate } from '../../scripts/resume/private';

// The privacy guard on this repository (RESUME-007, R4). `npm test` runs it, so
// every pull request's CI does. The exact-digits checks need the private file,
// which exists only on Robert's machine: CI runs the pattern checks.

const repo = join(import.meta.dirname, '..', '..');
const privateFile = privatePath();
const phone = existsSync(privateFile) ? readPrivate(privateFile) : null;

describe('Privacy guard', () => {
  let text: string;
  beforeAll(async () => {
    text = await pdfText(new Uint8Array(readFileSync(join(repo, 'public', 'resume.pdf'))));
  });

  it('Repository clean: no international phone number in a tracked text file', () => {
    const files = trackedTextFiles(repo);
    expect(files.length).toBeGreaterThan(50);
    // Binaries and the lockfile are skipped; openspec/ only by the pattern check.
    expect(files.some((f) => f.path === 'package-lock.json')).toBe(false);
    expect(files.some((f) => f.path === 'public/resume.pdf')).toBe(false);
    expect(files.some((f) => f.path.startsWith('openspec/'))).toBe(true);
    expect(fileProblems(files)).toEqual([]);
  });

  it.runIf(phone)("Repository clean: no tracked file holds the private phone's digits", () => {
    expect(fileProblems(trackedTextFiles(repo), phone)).toEqual([]);
  });

  it('No phone-like number in the public PDF', () => {
    expect(pdfTextProblems(text)).toEqual([]);
  });

  it.runIf(phone)("the public PDF does not hold the private phone's digits", () => {
    expect(pdfTextProblems(text, phone)).toEqual([]);
  });

  it.runIf(!phone)('skips the exact-digits checks: no private file here (as in CI)', () => {
    expect(phone).toBeNull();
  });

  it('Ignored paths: the private file and the apply outputs are git-ignored', () => {
    const paths = [
      'resume.private.json',
      'out/apply/Robert-Efros-Resume.pdf',
      'build/resume-apply/index.html',
    ];
    const result = spawnSync('git', ['check-ignore', ...paths], { cwd: repo, encoding: 'utf8' });
    expect(result.status).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual(paths);
  });
});
