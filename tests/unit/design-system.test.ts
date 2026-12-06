import { describe, expect, it } from 'vitest';
import bundleCss from '../../design-system/bundle.css?raw';
import tokensSource from '../../design-system/tokens.json?raw';
import { compileTokens } from '../../scripts/design-system/compile-tokens';
import { extractHxLayer } from '../../scripts/design-system/extract-hx-layer';
import designRoot from './fixtures/design-root.css?raw';

/** Parses the custom properties of a `:root { … }` block into a name → value map. */
function customProperties(css: string): Map<string, string> {
  const block = /:root\s*\{([^}]*)\}/.exec(css);
  if (!block) throw new Error('no :root block');
  const props = new Map<string, string>();
  for (const match of block[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    props.set(match[1], match[2].trim());
  }
  return props;
}

const tokens = JSON.parse(tokensSource) as Record<string, unknown>;
const compiled = compileTokens(tokens);
const compiledProps = customProperties(compiled);

type TokenList = { tokens: { name?: string; value: unknown }[] };
type EditableTokens = Record<string, TokenList> & { type: { families: Record<string, unknown> } };

/** A deep copy of tokens.json with `edit` applied, for the throw cases. */
function editedTokens(edit: (t: EditableTokens) => void): Record<string, unknown> {
  const copy = structuredClone(tokens) as EditableTokens;
  edit(copy);
  return copy;
}

describe('compileTokens', () => {
  it('Compiled values match the approved design', () => {
    const expected = customProperties(designRoot);
    expect(expected.size).toBe(62);
    for (const [name, value] of expected) {
      expect(compiledProps.get(name), name).toBe(value);
    }
    expect(Object.fromEntries(compiledProps)).toEqual(Object.fromEntries(expected));
    expect(compiledProps.get('--bg')).toBe('#0b0d12');
    expect(compiledProps.get('--accent-amber')).toBe('#ffb02e');
    expect(compiledProps.get('--gd-accent')).toBe('#6fb3ec');
    expect(compiledProps.get('--space-24')).toBe('96px');
    expect(compiledProps.get('--duration-slow')).toBe('600ms');
    expect(compiledProps.get('--accent')).toBe('var(--accent-amber)');
  });

  it('emits one :root block with one property per line', () => {
    expect(compiled.match(/:root\s*\{/g)).toHaveLength(1);
    const body = compiled.trim().split('\n').slice(1, -1);
    expect(body.every((line) => /^ {2}--[a-z0-9-]+: [^;]+;$/.test(line))).toBe(true);
  });

  it('Legacy and print values excluded', () => {
    const names = [...compiledProps.keys()];
    expect(names.filter((n) => n.startsWith('--legacy-'))).toEqual([]);
    expect(compiledProps.has('--font-outfit')).toBe(false);
    expect(compiledProps.has('--font-roboto')).toBe(false);
    expect(compiled).not.toMatch(/Outfit|Roboto/);
    expect(compiledProps.get('--bg')).not.toBe('#ffffff');

    // No print-theme value appears anywhere (where it differs from the dark one).
    const color = tokens.color as { tokens: { name: string; value: unknown }[] };
    const shadow = tokens.shadow as { tokens: { name: string; value: unknown }[] };
    for (const token of [...color.tokens, ...shadow.tokens]) {
      if (typeof token.value !== 'object' || token.value === null) continue;
      const { dark, print } = token.value as { dark: string; print: string };
      if (dark === print) continue;
      expect(compiledProps.get(`--${token.name}`), token.name).not.toBe(print);
    }
  });

  it('unknown token shape throws', () => {
    expect(() =>
      compileTokens(
        editedTokens((t) => {
          t.color.tokens[0].value = { dark: '#000', print: '#fff', contrast: '#111' };
        }),
      ),
    ).toThrow(/unknown value shape/);
    expect(() =>
      compileTokens(
        editedTokens((t) => {
          t.spacing.tokens[0].value = 4;
        }),
      ),
    ).toThrow(/unknown value shape/);
    expect(() =>
      compileTokens(
        editedTokens((t) => {
          delete t.radius.tokens[0].name;
        }),
      ),
    ).toThrow(/no name/);
    expect(() =>
      compileTokens(
        editedTokens((t) => {
          t.elevation = { tokens: [{ name: 'elevation-1', value: '1px' }] };
        }),
      ),
    ).toThrow(/unknown top-level group "elevation"/);
    expect(() =>
      compileTokens(
        editedTokens((t) => {
          t.type.families.serif = ['Georgia'];
        }),
      ),
    ).toThrow(/serif/);
  });
});

describe('extractHxLayer', () => {
  const layer = extractHxLayer(bundleCss);

  it('Extracted layer is v1 only', () => {
    for (const selector of [
      '.hx-root',
      '.hx-btn',
      '.hx-nav',
      '.hx-sheet',
      '.hx-section',
      '.hx-zone-godot',
      '.hx-reveal',
    ]) {
      expect(layer, selector).toContain(selector);
    }
    expect(layer).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(layer).not.toContain('.lg-');
    expect(layer).not.toContain('@import');
    expect(layer).not.toContain('fonts.googleapis.com');
    expect(layer.startsWith('/*')).toBe(true);
    expect(bundleCss.endsWith(layer)).toBe(true);
  });

  it('drops an @import left inside the v1 layer', () => {
    const css = `${bundleCss}\n@import url('https://fonts.googleapis.com/css2?family=X');\n.hx-x { color: red; }\n`;
    const out = extractHxLayer(css);
    expect(out).not.toContain('@import');
    expect(out).toContain('.hx-x { color: red; }');
  });

  it('throws when the v1 banner is missing', () => {
    expect(() => extractHxLayer(bundleCss.replaceAll('v1 · Hex', 'v2 · Other'))).toThrow(/banner/);
  });

  it('throws when a .lg- rule is left in the v1 layer', () => {
    expect(() => extractHxLayer(`${bundleCss}\n.lg-nav { color: red; }\n`)).toThrow(/\.lg-/);
  });

  it('throws when the v1 layer has no .hx-root', () => {
    const banner = bundleCss.indexOf('v1 · Hex');
    const css =
      bundleCss.slice(0, banner) + bundleCss.slice(banner).replaceAll('.hx-root', '.hx-top');
    expect(() => extractHxLayer(css)).toThrow(/\.hx-root/);
  });
});
