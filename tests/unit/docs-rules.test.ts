import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Pins the parallel-run rule (SITE-022 PR review F1): a distinct PW_PORT keeps
// runs apart only across worktrees, so the docs must not drift back to
// "distinct ports are enough".

const ROOT = join(import.meta.dirname, '..', '..');
const read = (name: string) => readFileSync(join(ROOT, name), 'utf8');
/** Collapses line wraps and indentation, so wrapped Markdown compares as one line. */
const flat = (s: string) => s.replace(/\s+/g, ' ');

describe('Parallel-run rule in the docs', () => {
  it('AGENTS.md says parallel runs need separate worktrees and names npm run preview', () => {
    const agents = flat(read('AGENTS.md'));
    expect(agents).toContain(
      'Parallel browser-test or Lighthouse runs need separate worktrees: never run two of `npm run build`, `npm run preview`, `test:e2e` or `test:lighthouse` at the same time in one worktree. Runs in different worktrees on one machine each need a distinct `PW_PORT`.',
    );
    expect(agents).not.toContain('give each a distinct `PW_PORT`');
  });

  it('the README preview row says separate worktrees', () => {
    const row = read('README.md')
      .split('\n')
      .find((line) => line.startsWith('| `npm run preview` |'));
    expect(row).toBeDefined();
    expect(row).toContain('separate worktrees');
    expect(row).not.toContain('give parallel runs distinct ports');
  });

  it('the README check row names both type-check configs', () => {
    const row = read('README.md')
      .split('\n')
      .find((line) => line.startsWith('| `npm run check` |'));
    expect(row).toContain('tsconfig.json');
    expect(row).toContain('tsconfig.node.json');
  });
});
