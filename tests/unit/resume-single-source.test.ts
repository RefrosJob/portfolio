import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { duplicatedSentences, resumeOnlyText } from '../../scripts/resume/single-source';

// No second copy of the text (RESUME-006 part 2): the résumé's own text must
// not also be on the site. The real check needs the built site (dist/); the
// e2e suite (whose web server builds it) repeats it, so CI always runs it.

const repo = join(import.meta.dirname, '..', '..');
const template = readFileSync(join(repo, 'resume', 'index.html'), 'utf8');
const dist = join(repo, 'dist', 'index.html');
const built = existsSync(dist);

describe('No second copy of the text', () => {
  it('splits the text outside slots into sentences and list items', () => {
    const text = resumeOnlyText(template);
    expect(text).toContain('Open to full-time roles and contracts.');
    expect(text).toContain(
      'Full-stack engineer with five years on retail betting products for US clients at Coolbet and, most recently, org-structure tools at Yester.',
    );
    expect(text).toContain('contact details on request');
    // Slot contents never count.
    expect(text.join('\n')).not.toMatch(/Based in Tallinn/);
  });

  it('names each sentence the site also has', () => {
    const site =
      '<html><body><p>Open to full-time roles and contracts. And more.</p><p>Other text that is long enough.</p></body></html>';
    expect(duplicatedSentences(template, site)).toEqual(['Open to full-time roles and contracts.']);
  });

  it.skipIf(!built)('No duplicated sentences (needs dist/: run npm run build)', () => {
    const duplicates = duplicatedSentences(template, readFileSync(dist, 'utf8'));
    expect(
      duplicates,
      `Résumé-only text also on the site; make it a data-cv slot:\n${duplicates.join('\n')}`,
    ).toEqual([]);
  });

  it.runIf(!built)('skips the site check: dist/ is not built (run npm run build)', () => {
    console.warn('resume-single-source: dist/index.html not built; the site check is skipped.');
  });
});
