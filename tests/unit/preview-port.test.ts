import { describe, expect, it } from 'vitest';
import { previewBaseUrl, previewPort, resumeBaseUrl, resumePort } from '../../scripts/preview-port';
import viteConfig from '../../vite.config';
import resumeViteConfig from '../../vite.resume.config';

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

describe("Résumé preview port follows the site's", () => {
  it('Default résumé port: 4180 with neither PW_PORT nor RESUME_PORT', () => {
    expect(resumePort({})).toBe(4180);
    expect(resumeBaseUrl({})).toBe('http://localhost:4180/');
  });

  it('Résumé port follows PW_PORT: 4174 gives 4181', () => {
    expect(resumePort({ PW_PORT: '4174' })).toBe(4181);
  });

  it('Chosen résumé port: RESUME_PORT=5000, whatever PW_PORT is', () => {
    expect(resumePort({ RESUME_PORT: '5000' })).toBe(5000);
    expect(resumePort({ RESUME_PORT: '5000', PW_PORT: '4174' })).toBe(5000);
    expect(resumePort({ RESUME_PORT: '5000', PW_PORT: 'abc' })).toBe(5000);
  });

  it.each(['abc', '70000', '80'])(
    'Invalid résumé port: RESUME_PORT=%s throws, naming the variable and value',
    (value) => {
      expect(() => resumePort({ RESUME_PORT: value })).toThrow(/RESUME_PORT/);
      expect(() => resumePort({ RESUME_PORT: value })).toThrow(`"${value}"`);
    },
  );

  it('Invalid résumé port: PW_PORT=65530 with RESUME_PORT unset throws, naming both', () => {
    const env = { PW_PORT: '65530' };
    expect(() => resumePort(env)).toThrow(/PW_PORT/);
    expect(() => resumePort(env)).toThrow(/RESUME_PORT/);
    expect(() => resumePort(env)).toThrow('65530');
  });

  it('the résumé preview uses the helper and fails on a busy port', () => {
    expect(resumeViteConfig.preview).toEqual({ port: resumePort(), strictPort: true });
  });
});
