import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// Guard (SITE-023 part 6, Q-015): the unredacted PipeBoard screenshot never
// enters the repository or the build. Only its SHA-256 is written here,
// computed once from the vault's Features/SITE/assets/pipeboard-epics.png;
// the file itself is never copied into the repo.

const UNREDACTED_NAME = 'pipeboard-epics.png';
const UNREDACTED_SHA256 = 'a5617dd794d3c2023cd738d32b586deec8a33a3f18c35c6edd9fe232053f7b71';

const ROOT = join(import.meta.dirname, '..', '..');
const DIST = join(ROOT, 'dist');

type Asset = { path: string; bytes: () => Buffer };

/** Paths whose name is the unredacted file's, or whose PNG bytes hash to it. */
function findPrivateAssets(files: Asset[], forbiddenSha256 = UNREDACTED_SHA256): string[] {
  return files
    .filter((f) => {
      if (basename(f.path).toLowerCase() === UNREDACTED_NAME) return true;
      if (!f.path.toLowerCase().endsWith('.png')) return false;
      return createHash('sha256').update(f.bytes()).digest('hex') === forbiddenSha256;
    })
    .map((f) => f.path);
}

/** Tracked files, plus untracked ones git doesn't ignore (they'd be tracked on the next add). */
function repoFiles(): Asset[] {
  const out = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    {
      cwd: ROOT,
    },
  ).toString('utf8');
  return out
    .split('\0')
    .filter(Boolean)
    .filter((p) => existsSync(join(ROOT, p)))
    .map((p) => ({ path: p, bytes: () => readFileSync(join(ROOT, p)) }));
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

function distFiles(): Asset[] {
  if (!existsSync(DIST)) return [];
  return walk(DIST).map((full) => ({
    path: relative(ROOT, full),
    bytes: () => readFileSync(full),
  }));
}

describe('Unredacted image never ships', () => {
  it('is not among the repository files', () => {
    const files = repoFiles();
    expect(files.length).toBeGreaterThan(0);
    expect(files.some((f) => f.path === 'src/assets/pipeboard-epics-redacted.png')).toBe(true);
    expect(findPrivateAssets(files)).toEqual([]);
  });

  it('is not in dist/ (when a build is present)', () => {
    expect(findPrivateAssets(distFiles())).toEqual([]);
  });

  it('the guard flags the file name and the unredacted bytes', () => {
    const png = (text: string) => () => Buffer.from(text);
    const planted = Buffer.from('pretend unredacted bytes');
    const plantedHash = createHash('sha256').update(planted).digest('hex');
    const files: Asset[] = [
      { path: 'src/assets/pipeboard-epics.png', bytes: png('anything') },
      { path: 'dist/assets/renamed-abc123.png', bytes: () => planted },
      { path: 'dist/assets/other.png', bytes: png('other') },
      { path: 'notes/pipeboard.txt', bytes: () => planted },
    ];
    expect(findPrivateAssets(files, plantedHash)).toEqual([
      'src/assets/pipeboard-epics.png',
      'dist/assets/renamed-abc123.png',
    ]);
  });
});
