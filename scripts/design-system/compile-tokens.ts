// Compiles the design system's tokens.json into one `:root { … }` block of CSS
// custom properties for one theme: dark (the site's) or print (the résumé's).
// Pure: no I/O.

/** A token value: theme-independent, or one value per theme. */
type TokenValue = string | { dark: string; print: string };

type Token = { name: string; value: TokenValue };

/** The themes a `{ dark, print }` token value can be compiled for. */
export type Theme = 'dark' | 'print';

/** The groups of tokens.json whose `tokens` list becomes custom properties, in output order. */
const TOKEN_GROUPS = [
  'color',
  'spacing',
  'radius',
  'shadow',
  'breakpoint',
  'hex',
  'duration',
  'easing',
  'glow',
] as const;

/** Font families that belong to the legacy (v0) layer and never reach the site. */
const LEGACY_FAMILIES = new Set(['outfit', 'roboto']);

/** Top-level keys of tokens.json that carry no custom properties. */
const NON_TOKEN_KEYS = new Set(['name', 'version', 'meta', 'type']);

function fail(message: string): never {
  throw new Error(`compileTokens: ${message}. Look at the new design-system version first.`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** `{other}` becomes `var(--other)`; anything else is kept as written. */
function resolve(value: string): string {
  const ref = /^\{([a-z0-9-]+)\}$/.exec(value);
  return ref ? `var(--${ref[1]})` : value;
}

/** The token's value for `theme`, or a throw for a shape this compiler does not know. */
function themeValue(group: string, token: unknown, theme: Theme): { name: string; value: string } {
  if (!isRecord(token) || typeof token.name !== 'string' || token.name === '') {
    fail(`a token in "${group}" has no name`);
  }
  const { name, value } = token as Token;
  if (typeof value === 'string') return { name, value: resolve(value) };
  if (
    isRecord(value) &&
    Object.keys(value).sort().join(',') === 'dark,print' &&
    typeof value.dark === 'string' &&
    typeof value.print === 'string'
  ) {
    return { name, value: resolve(value[theme]) };
  }
  fail(`token "${name}" in "${group}" has an unknown value shape: ${JSON.stringify(value)}`);
}

/**
 * Returns the custom properties of design system v1 for `theme` (default the
 * site's dark theme) as one `:root` block, one property per line, grouped as in
 * tokens.json. A `{ dark, print }` value gives its `theme` value; plain values
 * are the same for both themes, so both outputs have the same property names.
 * Skips `legacy-*` tokens and the legacy font families. Throws on a token shape
 * or token group it does not know.
 */
export function compileTokens(tokens: unknown, theme: Theme = 'dark'): string {
  if (!isRecord(tokens)) fail('tokens.json is not an object');

  const known = new Set<string>(TOKEN_GROUPS);
  for (const [key, group] of Object.entries(tokens)) {
    if (!known.has(key) && !NON_TOKEN_KEYS.has(key)) {
      fail(`unknown top-level group "${key}"${isRecord(group) ? '' : ' (not an object)'}`);
    }
  }

  const lines: string[] = [];
  for (const group of TOKEN_GROUPS) {
    const entry = tokens[group];
    if (!isRecord(entry) || !Array.isArray(entry.tokens)) {
      fail(`group "${group}" has no tokens list`);
    }
    for (const token of entry.tokens) {
      const { name, value } = themeValue(group, token, theme);
      if (name.startsWith('legacy-')) continue;
      lines.push(`  --${name}: ${value};`);
    }
  }

  const type = tokens.type;
  if (!isRecord(type) || !isRecord(type.families)) fail('type.families is missing');
  for (const [family, stack] of Object.entries(type.families)) {
    if (typeof stack !== 'string') fail(`font family "${family}" is not a string`);
    if (LEGACY_FAMILIES.has(family)) continue;
    lines.push(`  --font-${family}: ${stack};`);
  }

  return `:root {\n${lines.join('\n')}\n}\n`;
}
