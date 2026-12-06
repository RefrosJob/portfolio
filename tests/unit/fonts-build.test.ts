import { describe, expect, it } from 'vitest';

// Reads the production build. CI runs `npm test` before building, so it runs
// this file again after the browser tests (which build): see ci.yml.
// Vite's glob lists dist/assets/ (the loaders are never called) and reads the CSS raw.
const assetPaths = Object.keys(import.meta.glob('../../dist/assets/*'));
const cssFiles = import.meta.glob<string>('../../dist/assets/*.css', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const built = assetPaths.length > 0;
const SKIP_NOTE = built ? '' : ' (skipped: dist/assets/ is missing; run `npm run build` first)';

/** The faces the design uses (normal style), each in the latin and latin-ext subsets. */
const WEIGHTS: Record<string, number[]> = {
  inter: [400, 500, 600],
  'space-grotesk': [500, 600, 700],
  'jetbrains-mono': [400, 500],
  'pixelify-sans': [400, 500, 600],
};
const SUBSETS = ['latin', 'latin-ext'];

const expectedFaces = Object.entries(WEIGHTS)
  .flatMap(([family, weights]) =>
    weights.flatMap((weight) => SUBSETS.map((subset) => `${family} ${subset} ${weight}`)),
  )
  .sort();

const FONT_FILE = /\.(woff2?|ttf|otf|eot)$/i;
// Fontsource file names after Vite's hashing: <family>-<subset>-<weight>-<style>-<hash>.woff2
const FONTSOURCE_WOFF2 =
  /^(inter|space-grotesk|jetbrains-mono|pixelify-sans)-([a-z]+(?:-ext)?)-(\d{3})-(normal|italic)-[\w-]+\.woff2$/;

const assets = assetPaths.map((path) => path.slice(path.lastIndexOf('/') + 1));
const css = Object.values(cssFiles).join('\n');

/** The value of a custom property in the built CSS (the first declaration). */
function customProperty(name: string): string {
  const match = new RegExp(`${name}\\s*:\\s*([^;}]+)`).exec(css);
  if (!match) throw new Error(`${name} not found in the built CSS`);
  return match[1].trim();
}

describe.skipIf(!built)(`Built font files match the list${SKIP_NOTE}`, () => {
  const fontFiles = assets.filter((name) => FONT_FILE.test(name));

  it('ships only woff2 font files, all named as Fontsource normal-style faces', () => {
    expect(fontFiles.filter((name) => !FONTSOURCE_WOFF2.test(name))).toEqual([]);
  });

  it('ships exactly the listed families, weights and subsets', () => {
    const faces = fontFiles
      .flatMap((name): string[] => {
        const match = FONTSOURCE_WOFF2.exec(name);
        if (!match) return [];
        const [, family, subset, weight, style] = match;
        return [`${family} ${subset} ${weight}${style === 'normal' ? '' : ` ${style}`}`];
      })
      .sort();
    expect(faces).toEqual(expectedFaces);
  });
});

describe.skipIf(!built)(`Swap and fallbacks${SKIP_NOTE}`, () => {
  const fontFaces = css.match(/@font-face\s*\{[^}]*\}/g) ?? [];

  it('has one @font-face rule per shipped file, each with font-display: swap', () => {
    expect(fontFaces).toHaveLength(expectedFaces.length);
    for (const rule of fontFaces) {
      expect(rule).toMatch(/font-display\s*:\s*swap/);
    }
  });

  it('points every @font-face rule at a same-origin woff2 under /portfolio/assets/', () => {
    for (const rule of fontFaces) {
      const urls = [...rule.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((m) => m[1]);
      expect(urls).toHaveLength(1);
      expect(urls[0]).toMatch(/^\/portfolio\/assets\/[\w-]+\.woff2$/);
    }
  });

  it('keeps the design-system fallbacks at the end of the font stacks', () => {
    expect(customProperty('--font-sans')).toMatch(/system-ui,\s*sans-serif$/);
    expect(customProperty('--font-mono')).toMatch(/,\s*monospace$/);
  });
});
