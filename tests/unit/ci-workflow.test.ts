import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import ciSource from '../../.github/workflows/ci.yml?raw';
import playwrightConfig from '../../playwright.config';

type Step = { name?: string; uses?: string; run?: string; with?: Record<string, unknown> };
type Job = {
  'runs-on': string;
  steps: Step[];
  permissions?: unknown;
  environment?: unknown;
};
type Trigger = { branches?: string[]; 'paths-ignore'?: string[] };
type Workflow = {
  on: { push?: Trigger; pull_request?: Trigger } & Record<string, unknown>;
  permissions?: unknown;
  concurrency?: { group?: string; 'cancel-in-progress'?: unknown };
  jobs: Record<string, Job>;
};

const workflow = parse(ciSource) as Workflow;
const jobs = Object.values(workflow.jobs);
const steps = jobs.flatMap((job) => job.steps);
const runs = steps.flatMap((step) => (step.run ? [step.run] : []));

const DOCS_ONLY = ['openspec/**', '**/*.md', '.claude/**', '.agents/**'];

describe('ci.yml: Push to main runs the gates', () => {
  it('triggers on push to main and pull requests to main and dev only', () => {
    expect(Object.keys(workflow.on).sort()).toEqual(['pull_request', 'push']);
    expect(workflow.on.push?.branches).toEqual(['main']);
    expect([...(workflow.on.pull_request?.branches ?? [])].sort()).toEqual(['dev', 'main']);
  });

  it('uses the same docs-only paths-ignore list on both triggers', () => {
    expect(workflow.on.push?.['paths-ignore']).toEqual(DOCS_ONLY);
    expect(workflow.on.pull_request?.['paths-ignore']).toEqual(DOCS_ONLY);
  });

  it('runs check, unit tests, build and browser tests', () => {
    expect(runs).toContain('npm ci');
    expect(runs).toContain('npm run check');
    expect(runs).toContain('npm test');
    expect(runs).toContain('npm run test:e2e');
    // test:e2e builds first: Playwright's webServer runs the production build.
    const webServer = playwrightConfig.webServer;
    const command = Array.isArray(webServer) ? webServer[0]?.command : webServer?.command;
    expect(command).toMatch(/^npm run build && /);
  });

  it('checks the built font files after the browser tests have built dist/', () => {
    const e2e = runs.indexOf('npm run test:e2e');
    const fonts = runs.indexOf('npx vitest run tests/unit/fonts-build.test.ts');
    expect(fonts).toBeGreaterThan(e2e);
    expect(e2e).toBeGreaterThan(-1);
  });

  it('runs the Lighthouse gate on pull requests, after the browser tests', () => {
    const e2e = steps.findIndex((step) => step.run === 'npm run test:e2e');
    const lighthouse = steps.findIndex((step) => step.run === 'npm run test:lighthouse');
    expect(e2e).toBeGreaterThan(-1);
    expect(lighthouse).toBeGreaterThan(e2e);
    expect((steps[lighthouse] as Step & { if?: string }).if).toBe(
      "github.event_name == 'pull_request'",
    );
    expect(workflow.on.pull_request).toBeDefined();
  });

  it('lists npm run test:lighthouse among the gates in AGENTS.md', () => {
    const agents = readFileSync(join(import.meta.dirname, '..', '..', 'AGENTS.md'), 'utf8');
    const gates = agents.slice(agents.indexOf('- Gates,'), agents.indexOf('- WSL2'));
    expect(gates).toContain('`npm run test:lighthouse`');
  });

  it('cancels superseded runs for pull requests only, never for pushes to main', () => {
    expect(workflow.concurrency?.['cancel-in-progress']).toBe(
      // biome-ignore lint/suspicious/noTemplateCurlyInString: a GitHub Actions expression, not a JS template
      "${{ github.event_name == 'pull_request' }}",
    );
  });
});

describe('ci.yml: CI never deploys', () => {
  it('has a read-only token and no deploy permissions or environments', () => {
    expect(workflow.permissions).toEqual({ contents: 'read' });
    for (const job of jobs) {
      expect(job.permissions).toBeUndefined();
      expect(job.environment).toBeUndefined();
    }
  });

  it('has no Pages, publish or push step', () => {
    for (const step of steps) {
      expect(step.uses ?? '').not.toMatch(/pages|gh-pages|deploy|publish/i);
      expect(step.run ?? '').not.toMatch(/git\s+push|gh-pages|deploy|publish/i);
    }
  });
});
