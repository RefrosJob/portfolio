// Finds the local files dist/index.html points to that dist/ lacks (SITE-024
// part 4), so no link (a résumé button, an icon, the Open Graph image) goes to a
// missing file at launch. Used by scripts/launch-check.ts.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const SITE_URL = 'https://refrosjob.github.io/portfolio/';
const BASE_PATH = '/portfolio/';

type Tag = { name: string; attrs: Record<string, string> };

const decodeEntities = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

/** The start tags of the elements the check reads, with their attributes (lower-case names). */
function tagsOf(html: string): Tag[] {
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, '');
  return [...withoutComments.matchAll(/<(a|link|img|script|source|meta)\b([^>]*)>/gi)].map(
    ([, name = '', rest = '']) => {
      const attrs: Record<string, string> = {};
      for (const m of rest.matchAll(
        /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g,
      )) {
        const key = (m[1] ?? '').toLowerCase();
        attrs[key] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
      }
      return { name: name.toLowerCase(), attrs };
    },
  );
}

/** Every URL the page references, from exactly the attributes the launch check reads. */
export function referencedUrls(html: string): string[] {
  const urls: string[] = [];
  for (const { name, attrs } of tagsOf(html)) {
    if ((name === 'a' || name === 'link') && 'href' in attrs) urls.push(attrs.href ?? '');
    if ((name === 'img' || name === 'script' || name === 'source') && 'src' in attrs) {
      urls.push(attrs.src ?? '');
    }
    if ((name === 'img' || name === 'source') && attrs.srcset) {
      for (const candidate of attrs.srcset.split(',')) {
        const url = candidate.trim().split(/\s+/)[0];
        if (url) urls.push(url);
      }
    }
    if (
      name === 'meta' &&
      (attrs.property === 'og:image' || attrs.name === 'twitter:image') &&
      'content' in attrs
    ) {
      urls.push(attrs.content ?? '');
    }
  }
  return urls.map((url) => url.trim());
}

/**
 * The dist-relative file a URL points to, or null when it isn't local: a URL is
 * local when it has no scheme (and no host), or starts with the site's own URL.
 * `mailto:`, `tel:`, `#…` and other hosts are skipped. The `/portfolio/` base,
 * query strings and fragments are stripped; the site root is `index.html`.
 */
export function localFile(url: string): string | null {
  let path: string;
  if (url.startsWith(SITE_URL)) {
    path = url.slice(SITE_URL.length);
  } else if (url === '' || url.startsWith('#') || url.startsWith('//')) {
    return null;
  } else if (/^[a-z][a-z\d+.-]*:/i.test(url)) {
    return null;
  } else {
    path = url;
  }
  path = path.replace(/[?#].*$/, '');
  if (path.startsWith(BASE_PATH)) path = path.slice(BASE_PATH.length);
  else if (path.startsWith('/')) path = path.slice(1);
  path = decodeURIComponent(path.replace(/^\.\//, ''));
  if (path === '' || path.endsWith('/')) path += 'index.html';
  return path;
}

/** The local files `distDir/index.html` references that don't exist in `distDir`, each once. */
export function findMissingFiles(distDir: string): string[] {
  const html = readFileSync(join(distDir, 'index.html'), 'utf8');
  const files = referencedUrls(html)
    .map(localFile)
    .filter((file): file is string => file !== null);
  const missing = files.filter((file) => {
    const full = join(distDir, file);
    return !existsSync(full) || !statSync(full).isFile();
  });
  return [...new Set(missing)];
}

/** Files the launch needs in dist/ whatever the page links (Acceptance 10, 11). */
export const REQUIRED_FILES = ['index.html', 'og-image.png', 'favicon.svg', 'apple-touch-icon.png'];

/** The required files `distDir` lacks. */
export function missingRequiredFiles(distDir: string): string[] {
  return REQUIRED_FILES.filter((file) => !existsSync(join(distDir, file)));
}

/** The failure message for missing files, or null when nothing is missing. */
export function missingFilesReport(missing: string[]): string | null {
  return missing.length === 0 ? null : `Missing from dist/: ${missing.join(', ')}`;
}
