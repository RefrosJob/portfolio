import { describe, expect, it } from 'vitest';
import { previewBaseUrl, previewPort } from '../../scripts/preview-port';
import viteConfig from '../../vite.config';

describe('Configurable preview port', () => {
  it('Default port: 4173 when PW_PORT is unset', () => {
    expect(previewPort({})).toBe(4173);
    expect(previewBaseUrl({})).toBe('http://localhost:4173/portfolio/');
  });

  it('Chosen port: PW_PORT=4999', () => {
    const env = { PW_PORT: '4999' };
    expect(previewPort(env)).toBe(4999);
    expect(previewBaseUrl(env)).toBe('http://localhost:4999/portfolio/');
  });

  it.each(['abc', '70000'])(
    'Invalid port: PW_PORT=%s throws, naming the variable and value',
    (value) => {
      const env = { PW_PORT: value };
      expect(() => previewPort(env)).toThrow(/PW_PORT/);
      expect(() => previewPort(env)).toThrow(value);
      expect(() => previewBaseUrl(env)).toThrow(value);
    },
  );

  it('vite preview uses the helper and fails on a busy port', () => {
    expect(viteConfig.preview).toEqual({ port: previewPort(), strictPort: true });
  });
});
