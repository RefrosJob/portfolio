import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { afterAll, describe, expect, it } from 'vitest';
import { PRIVATE_FILE, privatePath, readPrivate } from '../../scripts/resume/private';
import {
  fillPrivate,
  renderPrint,
  resumeVariant,
  variantOutDir,
} from '../../scripts/resume/variant';

// The apply résumé (RESUME-007): the phone from an untracked private file,
// only in the Apply variant. Tests never use a real phone: decoys are built
// from parts at run time and written to a temp folder.

const repo = join(import.meta.dirname, '..', '..');
const template = readFileSync(join(repo, 'resume', 'index.html'), 'utf8');
const site = readFileSync(join(repo, 'index.html'), 'utf8');

const DECOY = ['+000', '0000', '0000'].join(' ');
const tmp = mkdtempSync(join(tmpdir(), 'resume-private-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

function privateFile(name: string, content: string): string {
  const path = join(tmp, name);
  writeFileSync(path, content);
  return path;
}

const decoyFile = privateFile('decoy.json', JSON.stringify({ phone: DECOY }));

function contactItems(html: string): Element[] {
  const { document } = new JSDOM(html).window;
  return Array.from(document.querySelectorAll('.hx-cv__contact > li'));
}

function sheetText(html: string): string {
  const { document } = new JSDOM(html).window;
  document.querySelector('.s-ph')?.closest('li')?.remove();
  return document.querySelector('.s-sheet')?.textContent ?? '';
}

/** Runs `npm run resume:apply`'s script with the private file at `path`. */
function runApply(path: string) {
  return spawnSync(process.execPath, [join(repo, 'scripts', 'resume', 'pdf.ts'), '--apply'], {
    cwd: repo,
    encoding: 'utf8',
    env: { ...process.env, RESUME_PRIVATE: path },
    timeout: 60_000,
  });
}

/** The apply PDF's state, to check that a failed run wrote nothing. */
function applyOutput(): string {
  const out = join(repo, 'out', 'apply', 'Robert-Efros-Resume.pdf');
  return existsSync(out) ? `${statSync(out).mtimeMs}` : 'absent';
}

describe('Apply build', () => {
  it('Apply variant: the phone item right after the email, class s-ph; the rest equals the public page', () => {
    const env = { RESUME_VARIANT: 'apply', RESUME_PRIVATE: decoyFile };
    const apply = renderPrint(template, site, env);
    const pub = renderPrint(template, site, {});

    const items = contactItems(apply);
    const email = items.findIndex((li) => li.querySelector('a[href^="mailto:"]'));
    expect(email).toBeGreaterThanOrEqual(0);
    const phone = items[email + 1];
    expect(phone.querySelector('.s-ph')?.textContent).toBe(DECOY);
    expect(phone.textContent).toBe(DECOY);
    expect(phone.hasAttribute('data-cv-private')).toBe(false);
    expect(items).toHaveLength(contactItems(pub).length + 1);

    expect(sheetText(apply)).toBe(sheetText(pub));
    expect(sheetText(apply)).not.toContain(DECOY);
  });

  it('selects the variant and its output folder from RESUME_VARIANT', () => {
    expect(resumeVariant({ RESUME_VARIANT: 'apply' })).toBe('apply');
    expect(resumeVariant({})).toBe('public');
    expect(variantOutDir('apply')).toBe('build/resume-apply');
    expect(variantOutDir('public')).toBe('build/resume');
    expect(privatePath({})).toBe(join(repo, PRIVATE_FILE));
    expect(privatePath({ RESUME_PRIVATE: decoyFile })).toBe(decoyFile);
  });

  it('readPrivate returns the phone from a valid file', () => {
    expect(readPrivate(decoyFile)).toBe(DECOY);
    const dashed = ['+000', '0000-0000'].join('-');
    expect(readPrivate(privateFile('dashed.json', JSON.stringify({ phone: dashed })))).toBe(dashed);
  });

  it('Missing private file: names the file, its shape, and that it is never committed', () => {
    const missing = join(tmp, 'nope', PRIVATE_FILE);
    expect(() => readPrivate(missing)).toThrow(missing);
    expect(() => readPrivate(missing)).toThrow('{ "phone": "…" }');
    expect(() => readPrivate(missing)).toThrow(/must never be committed/);
  });

  it('Missing private file: resume:apply exits non-zero and writes nothing', () => {
    const missing = join(tmp, 'nope', PRIVATE_FILE);
    const before = applyOutput();
    const result = runApply(missing);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(missing);
    expect(result.stderr).toContain('{ "phone": "…" }');
    expect(result.stderr).toMatch(/must never be committed/);
    expect(result.stderr).toMatch(/was not written/);
    expect(applyOutput()).toBe(before);
  });

  it('Invalid private file: not JSON, no phone, too few digits, not international', () => {
    const cases: [string, string, RegExp][] = [
      ['bad.json', '{ phone: ', /not valid JSON/],
      ['empty.json', JSON.stringify({ mobile: DECOY }), /has no "phone"/],
      ['short.json', JSON.stringify({ phone: ['+000', '00'].join(' ') }), /5 digits.*at least 7/],
      [
        'joined.json',
        JSON.stringify({ phone: ['+372', '5555', '5555'].join('') }),
        /international form/,
      ],
      ['local.json', JSON.stringify({ phone: ['5555', '5555'].join(' ') }), /international form/],
    ];
    for (const [name, content, message] of cases) {
      const path = privateFile(name, content);
      expect(() => readPrivate(path), name).toThrow(message);
      expect(() => readPrivate(path), name).toThrow(path);
    }
  });

  it('Invalid private file: resume:apply exits non-zero naming the problem', () => {
    const path = privateFile('bad-run.json', 'not json');
    const before = applyOutput();
    const result = runApply(path);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/not valid JSON/);
    expect(applyOutput()).toBe(before);
  });
});

describe('Public build never reads the phone', () => {
  it('Decoy phone not used: no 0000 0000 and no phone item in the public HTML', () => {
    const html = renderPrint(template, site, { RESUME_PRIVATE: decoyFile });
    expect(html).not.toContain(['0000', '0000'].join(' '));
    expect(html).not.toContain('s-ph');
    expect(html).not.toContain('data-cv-private');
  });

  it('the public page never opens the private file (an invalid one changes nothing)', () => {
    const bad = privateFile('never-read.json', 'not json');
    expect(() => renderPrint(template, site, { RESUME_PRIVATE: bad })).not.toThrow();
    expect(renderPrint(template, site, { RESUME_PRIVATE: bad })).toBe(
      renderPrint(template, site, {}),
    );
  });

  it('fillPrivate removes the phone item when there is no phone', () => {
    const html = '<ul><li>a</li><li data-cv-private="phone"><span class="s-ph"></span></li></ul>';
    expect(contactItemsOf(fillPrivate(html, null))).toEqual(['a']);
  });
});

function contactItemsOf(html: string): string[] {
  const { document } = new JSDOM(html).window;
  return Array.from(document.querySelectorAll('li'), (li) => li.textContent ?? '');
}
