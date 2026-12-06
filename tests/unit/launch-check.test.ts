import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  findMissingFiles,
  localFile,
  missingFilesReport,
  missingRequiredFiles,
  referencedUrls,
} from '../../scripts/launch-files';

const fixture = (name: string) => join(import.meta.dirname, 'fixtures', 'launch-dist', name);

describe('Launch readiness check: local links exist in dist/', () => {
  it('Complete build passes', () => {
    expect(findMissingFiles(fixture('complete'))).toEqual([]);
    expect(missingRequiredFiles(fixture('complete'))).toEqual([]);
  });

  it('reads every attribute the check covers, including each srcset URL and og/twitter images', () => {
    const urls = referencedUrls(
      '<link href="/a.css"><a href="/b"></a><img src="/c.jpg" srcset="/d.jpg 1x, /e.jpg 2x">' +
        '<script src="/f.js"></script><picture><source src="/g.webp" srcset="/h.webp"></picture>' +
        '<meta property="og:image" content="/i.png"><meta name="twitter:image" content="/j.png">' +
        '<meta name="description" content="/not-a-file"><meta property="og:url" content="/k">',
    );
    expect(urls.sort()).toEqual(
      [
        '/a.css',
        '/b',
        '/c.jpg',
        '/d.jpg',
        '/e.jpg',
        '/f.js',
        '/g.webp',
        '/h.webp',
        '/i.png',
        '/j.png',
      ].sort(),
    );
  });

  it('Missing file fails: a /portfolio/resume.pdf link the build lacks', () => {
    const missing = findMissingFiles(fixture('missing-resume'));
    expect(missing).toEqual(['resume.pdf']);
    expect(missingFilesReport(missing)).toBe('Missing from dist/: resume.pdf');
    expect(missingFilesReport([])).toBeNull();
  });

  it('Absolute site URL checked', () => {
    expect(findMissingFiles(fixture('absolute-resume'))).toEqual(['resume.pdf']);
  });

  it('External links ignored', () => {
    for (const url of [
      'https://github.com/RefrosJob',
      'mailto:someone@example.com',
      'tel:+10000000000',
      '#contact',
      '//cdn.example.com/x.js',
      'https://refrosjob.github.io/other/x.png',
    ]) {
      expect(localFile(url), url).toBeNull();
    }
    // The fixtures link to all of these; only the résumé is reported.
    expect(findMissingFiles(fixture('missing-resume'))).toEqual(['resume.pdf']);
  });

  it('strips the base, query strings and fragments; the site root is index.html', () => {
    expect(localFile('/portfolio/resume.pdf?v=2#page=1')).toBe('resume.pdf');
    expect(localFile('https://refrosjob.github.io/portfolio/og-image.png')).toBe('og-image.png');
    expect(localFile('https://refrosjob.github.io/portfolio/')).toBe('index.html');
    expect(localFile('/portfolio/')).toBe('index.html');
    expect(localFile('assets/a%20b.css')).toBe('assets/a b.css');
  });

  it('names the required files a build lacks', () => {
    expect(missingRequiredFiles(fixture('missing-resume'))).toEqual([
      'og-image.png',
      'apple-touch-icon.png',
    ]);
  });
});

describe('Live verification', () => {
  /** playwright.config.ts as it loads with PW_LIVE set to `value` (or unset). */
  const configWith = async (value: string | undefined) => {
    const before = process.env.PW_LIVE;
    if (value === undefined) delete process.env.PW_LIVE;
    else process.env.PW_LIVE = value;
    vi.resetModules();
    try {
      return (await import('../../playwright.config')).default;
    } finally {
      if (before === undefined) delete process.env.PW_LIVE;
      else process.env.PW_LIVE = before;
    }
  };

  it('Not in the regular suites: without PW_LIVE there is no live project', async () => {
    const config = await configWith(undefined);
    expect((config.projects ?? []).map((p) => p.name)).toEqual(['desktop', 'phone']);
    expect(config.testDir).toBe('tests/e2e');
    expect(config.webServer).toBeDefined();
  });

  it('with PW_LIVE=1 the live project targets the published site from tests/live, without a server', async () => {
    const config = await configWith('1');
    const live = config.projects?.find((p) => p.name === 'live');
    expect(live?.testDir).toBe('tests/live');
    expect(live?.use?.baseURL).toBe('https://refrosjob.github.io/portfolio/');
    expect(config.webServer).toBeUndefined();
  });

  it('test:live selects the live project with PW_LIVE=1', async () => {
    const { default: pkg } = await import('../../package.json');
    expect(pkg.scripts['test:live']).toBe('PW_LIVE=1 playwright test --project live');
    expect(pkg.scripts['test:e2e']).toBe('playwright test');
  });
});

describe('Launch checklist and rollback (docs/launch.md)', () => {
  const doc = readFileSync(join(import.meta.dirname, '..', '..', 'docs', 'launch.md'), 'utf8');
  const launch = doc.slice(0, doc.indexOf('## Rollback'));
  const rollback = doc.slice(doc.indexOf('## Rollback'));
  /** Asserts each needle occurs in `text`, in the given order. */
  const expectInOrder = (text: string, needles: string[]) => {
    let from = 0;
    for (const needle of needles) {
      const at = text.indexOf(needle, from);
      expect(at, `"${needle}" after position ${from}`).toBeGreaterThanOrEqual(0);
      from = at + needle.length;
    }
  };

  it('Checklist complete: the six steps in order, with their commands and settings paths', () => {
    expectInOrder(launch, [
      '1. **Confirm the integration state.**',
      '`legacy` holds the old code',
      '`main` holds the new history',
      'release pull',
      '2. **Run the readiness check**',
      'npm run launch:check',
      '3. **Set the repository variable `SITE_LIVE` to `true`**',
      'Settings → Secrets and',
      '4. **Run the deploy**: Actions → Deploy → Run workflow, branch `main`',
      '5. **Check the live site**',
      'npm run test:live',
      'wait 5 minutes and run',
      '6. **Refresh the LinkedIn preview**',
      'Post Inspector',
    ]);
  });

  it('Rollback complete: SITE_LIVE off, Pages back to gh-pages, wait and check; the way back; keep gh-pages', () => {
    expectInOrder(rollback, [
      '1. **Set `SITE_LIVE` to `false`**',
      '2. **Switch Pages back to the branch**',
      'Settings → Pages → Build and deployment',
      '*Deploy from a branch*, branch `gh-pages`, folder `/ (root)`',
      'gh api -X PUT repos/RefrosJob/portfolio/pages -f build_type=legacy -f "source[branch]=gh-pages" -f "source[path]=/"',
      '3. **Wait for the Pages build**',
      'check that the',
      '**Never delete the `gh-pages` branch**',
      '### Returning to the new site',
      'Source: *GitHub Actions*',
      '`SITE_LIVE` to `true`',
      'run the deploy',
    ]);
  });
});
