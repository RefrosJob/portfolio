// Derives the site's component stylesheet from the design system's
// bundle.css: the v1 (Hex) layer only. Pure: no I/O.

/** Text inside the comment that opens the v1 layer in bundle.css. */
export const V1_BANNER = 'v1 · Hex';

function fail(message: string): never {
  throw new Error(`extractHxLayer: ${message}. Look at the new design-system version first.`);
}

/**
 * Returns everything from the comment that carries the `v1 · Hex` banner to
 * the end of `css`, without any `@import` statement. Throws if the banner is
 * missing, if a legacy `.lg-` rule is left, or if `.hx-root` is absent.
 */
export function extractHxLayer(css: string): string {
  const banner = css.indexOf(V1_BANNER);
  if (banner === -1) fail(`the "${V1_BANNER}" banner comment is missing`);

  const commentStart = css.lastIndexOf('/*', banner);
  const commentEnd = css.lastIndexOf('*/', banner);
  if (commentStart === -1 || commentEnd > commentStart) {
    fail(`the "${V1_BANNER}" banner is not inside a comment`);
  }

  const layer = css.slice(commentStart).replace(/@import\s[^;]*;[ \t]*\r?\n?/g, '');

  if (layer.includes('.lg-')) fail('the v1 layer still contains a legacy .lg- rule');
  if (!layer.includes('.hx-root')) fail('the v1 layer has no .hx-root rule');
  return layer;
}
