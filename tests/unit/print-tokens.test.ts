import { describe, expect, it } from 'vitest';
import tokensSource from '../../design-system/tokens.json?raw';
import { compileTokens } from '../../scripts/design-system/compile-tokens';
import designRoot from './fixtures/design-root.css?raw';
import printRoot from './fixtures/resume-print-root.css?raw';

// Print-theme tokens for the résumé print page (RESUME-006 part 1).

/** Parses the custom properties of a `:root { … }` block into a name → value map. */
function customProperties(css: string): Map<string, string> {
  const block = /:root\s*\{([^}]*)\}/.exec(css.replace(/\/\*[\s\S]*?\*\//g, ''));
  if (!block) throw new Error('no :root block');
  const props = new Map<string, string>();
  for (const match of block[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    props.set(match[1], match[2].trim());
  }
  return props;
}

const tokens = JSON.parse(tokensSource) as Record<string, unknown>;
const print = customProperties(compileTokens(tokens, 'print'));
const site = customProperties(compileTokens(tokens));

describe("compileTokens(tokens, 'print')", () => {
  it('Print tokens match the design', () => {
    const expected = customProperties(printRoot);
    expect(expected.size).toBe(62);
    expect(Object.fromEntries(print)).toEqual(Object.fromEntries(expected));
    expect(print.get('--bg')).toBe('#ffffff');
    expect(print.get('--accent-amber')).toBe('#b25e00');
    expect(print.get('--shadow-card')).toBe('none');
    expect(print.get('--gd-accent')).toBe('#6fb3ec');
    expect(print.get('--font-pixel')).toBe('"Pixelify Sans", "JetBrains Mono", monospace');
  });

  it('Same names as the site', () => {
    expect([...print.keys()].sort()).toEqual([...site.keys()].sort());
  });

  it('Site tokens unchanged', () => {
    expect(compileTokens(tokens, 'dark')).toBe(compileTokens(tokens));
    expect(Object.fromEntries(site)).toEqual(Object.fromEntries(customProperties(designRoot)));
    expect(site.get('--bg')).toBe('#0b0d12');
    expect(site.get('--shadow-card')).not.toBe('none');
  });
});
