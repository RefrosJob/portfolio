// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import packageSource from '../../package.json?raw';
import browserSource from '../../tsconfig.json?raw';
import nodeSource from '../../tsconfig.node.json?raw';

type TsConfig = {
  compilerOptions: Record<string, unknown> & { types?: string[] };
  include: string[];
};

const browser = JSON.parse(browserSource) as TsConfig;
const node = JSON.parse(nodeSource) as TsConfig;
const pkg = JSON.parse(packageSource) as { scripts: Record<string, string> };

const repo = resolve(import.meta.dirname, '../..');
const fixtures = join(repo, 'tests/unit/fixtures/tsconfig');
const cacheDir = join(repo, 'node_modules/.cache/site-020');
const tsc = join(repo, 'node_modules/.bin/tsc');

function withoutKeys(options: Record<string, unknown>, keys: string[]) {
  return Object.fromEntries(Object.entries(options).filter(([key]) => !keys.includes(key)));
}

/** Type-checks one file with `tsconfig.json`'s options; the temporary config is removed afterwards. */
function checkWithBrowserConfig(fixture: string) {
  const config = join(cacheDir, `tsconfig.${fixture.replace(/\W/g, '-')}.json`);
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(
    config,
    JSON.stringify({ extends: join(repo, 'tsconfig.json'), include: [join(fixtures, fixture)] }),
  );
  try {
    const result = spawnSync(tsc, ['--noEmit', '-p', config], { cwd: repo, encoding: 'utf8' });
    return { status: result.status, output: `${result.stdout}${result.stderr}`, config };
  } finally {
    rmSync(config, { force: true });
  }
}

describe('Type check covers the build scripts: Config coverage', () => {
  it('tsconfig.json covers only the page code, without Node types or .ts specifiers', () => {
    expect([...browser.include].sort()).toEqual(['resume', 'src']);
    expect(browser.compilerOptions.types ?? []).not.toContain('node');
    expect(browser.compilerOptions).not.toHaveProperty('allowImportingTsExtensions');
  });

  it('tsconfig.node.json covers scripts, tests and configs, with Node types and .ts specifiers', () => {
    expect([...node.include].sort()).toEqual(['*.config.ts', 'scripts', 'tests']);
    expect(node.compilerOptions.types).toContain('node');
    expect(node.compilerOptions.types).toContain('vite/client');
    expect(node.compilerOptions.allowImportingTsExtensions).toBe(true);
  });

  it('both configs have the same compiler options apart from types and .ts specifiers', () => {
    const differing = ['types', 'allowImportingTsExtensions'];
    expect(withoutKeys(node.compilerOptions, differing)).toEqual(
      withoutKeys(browser.compilerOptions, differing),
    );
  });

  it('the check script runs tsc --noEmit once for each config', () => {
    const runs = pkg.scripts.check.split('&&').map((part) => part.trim());
    expect(runs.filter((run) => run.startsWith('tsc '))).toEqual([
      'tsc --noEmit -p tsconfig.json',
      'tsc --noEmit -p tsconfig.node.json',
    ]);
  });
});

describe('Type check covers the build scripts: Browser config rejects a Node global', () => {
  it('fails on process.env in page code', () => {
    const { status, output, config } = checkWithBrowserConfig('node-global.ts');
    expect(status).not.toBe(0);
    expect(output).toMatch(/TS2580|TS2591/);
    expect(output).toContain('process');
    expect(existsSync(config)).toBe(false);
  });

  it('passes on a DOM global in page code', () => {
    const { status, output, config } = checkWithBrowserConfig('browser-only.ts');
    expect(output).toBe('');
    expect(status).toBe(0);
    expect(existsSync(config)).toBe(false);
  });
});
