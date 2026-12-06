import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import ciSource from '../../.github/workflows/ci.yml?raw';
import deploySource from '../../.github/workflows/deploy.yml?raw';

type Step = {
  name?: string;
  id?: string;
  uses?: string;
  run?: string;
  with?: Record<string, unknown>;
};
type Job = {
  if?: string;
  'runs-on': string;
  steps: Step[];
  permissions?: Record<string, string>;
  environment?: string | { name?: string; url?: string };
};
type Workflow = {
  name?: string;
  on: Record<string, unknown>;
  permissions?: Record<string, string>;
  concurrency?: { group?: string; 'cancel-in-progress'?: unknown };
  jobs: Record<string, Job>;
};

const ci = parse(ciSource) as Workflow;
const deploy = parse(deploySource) as Workflow;
const deployJobs = Object.values(deploy.jobs);
const deployJob = deployJobs[0] as Job;
const deploySteps = deployJob.steps;

// The exact condition from the site-deploy spec.
const SPEC_CONDITION =
  "vars.SITE_LIVE == 'true' && (github.event_name == 'workflow_dispatch' || (github.event.workflow_run.conclusion == 'success' && github.event.workflow_run.event == 'push' && github.event.workflow_run.head_branch == 'main' && github.event.workflow_run.head_repository.full_name == github.repository))";

const normalise = (text: string) =>
  text
    .trim()
    .replace(/^\$\{\{([\s\S]*)\}\}$/, '$1')
    .replace(/\s+/g, ' ')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')')
    .trim();

type Context = Record<string, string | undefined>;

/**
 * Evaluates a GitHub Actions expression made of context paths, string literals,
 * `==`, `&&`, `||` and parentheses. A missing context path is the empty string,
 * which (like GitHub's null) equals no literal used here.
 */
function evaluate(expression: string, context: Context): boolean {
  const tokens = expression.match(/'[^']*'|==|&&|\|\||\(|\)|[A-Za-z_][\w.]*/g) ?? [];
  const leftover = expression.replace(/'[^']*'|==|&&|\|\||\(|\)|[A-Za-z_][\w.]*|\s+/g, '');
  if (leftover !== '') throw new Error(`Unsupported syntax: ${leftover}`);
  let position = 0;
  const peek = () => tokens[position];
  const take = (expected?: string) => {
    const token = tokens[position++];
    if (token === undefined || (expected !== undefined && token !== expected)) {
      throw new Error(`Expected ${expected ?? 'a token'}, got ${token}`);
    }
    return token;
  };
  const value = (): string => {
    const token = take();
    if (token.startsWith("'")) return token.slice(1, -1);
    return context[token] ?? '';
  };
  const primary = (): boolean => {
    if (peek() === '(') {
      take('(');
      const result = or();
      take(')');
      return result;
    }
    const left = value();
    take('==');
    return left === value();
  };
  const and = (): boolean => {
    let result = primary();
    while (peek() === '&&') {
      take('&&');
      const right = primary();
      result = result && right;
    }
    return result;
  };
  const or = (): boolean => {
    let result = and();
    while (peek() === '||') {
      take('||');
      const right = and();
      result = result || right;
    }
    return result;
  };
  const result = or();
  if (position !== tokens.length) throw new Error(`Unexpected ${peek()}`);
  return result;
}

const REPO = 'RefrosJob/portfolio';

function ciRun(overrides: Context): Context {
  return {
    'github.repository': REPO,
    'github.event_name': 'workflow_run',
    'github.event.workflow_run.conclusion': 'success',
    'github.event.workflow_run.event': 'push',
    'github.event.workflow_run.head_branch': 'main',
    'github.event.workflow_run.head_repository.full_name': REPO,
    'vars.SITE_LIVE': 'true',
    ...overrides,
  };
}

function dispatch(siteLive: string): Context {
  return {
    'github.repository': REPO,
    'github.event_name': 'workflow_dispatch',
    'vars.SITE_LIVE': siteLive,
  };
}

describe('deploy.yml: Deploy after green CI on main', () => {
  it('Trigger and commit: follows CI on main and manual dispatch, checking out the tested commit', () => {
    expect(Object.keys(deploy.on).sort()).toEqual(['workflow_dispatch', 'workflow_run']);
    const run = deploy.on.workflow_run as {
      workflows?: string[];
      types?: string[];
      branches?: string[];
    };
    expect(ci.name).toBeTruthy();
    expect(run.workflows).toContain(ci.name);
    expect(run.types).toEqual(['completed']);
    expect(run.branches).toEqual(['main']);

    const checkout = deploySteps.find((step) => step.uses?.startsWith('actions/checkout@'));
    expect(String(checkout?.with?.ref)).toMatch(
      /^\$\{\{\s*github\.event\.workflow_run\.head_sha\s*\|\|/,
    );
  });

  it('builds with npm ci and npm run build and deploys dist/ with the Pages actions', () => {
    const runs = deploySteps.flatMap((step) => (step.run ? [step.run] : []));
    expect(runs).toEqual(['npm ci', 'npm run build']);
    const upload = deploySteps.find((step) =>
      step.uses?.startsWith('actions/upload-pages-artifact@'),
    );
    expect(upload?.with?.path).toBe('dist');
    expect(deploySteps.some((step) => step.uses?.startsWith('actions/deploy-pages@'))).toBe(true);
  });

  it('Only pushes from this repository deploy: the job condition is exactly the spec string', () => {
    expect(deployJobs).toHaveLength(1);
    expect(normalise(deployJob.if ?? '')).toBe(SPEC_CONDITION);
  });

  it('CI runs on push to main', () => {
    const push = ci.on.push as { branches?: string[] } | undefined;
    expect(push?.branches).toContain('main');
  });
});

describe('deploy.yml: Gated by SITE_LIVE', () => {
  const condition = normalise(deployJob.if ?? '');
  const cases: [string, Context, boolean][] = [
    [
      "a fork pull request's CI run whose branch is main",
      ciRun({
        'github.event.workflow_run.event': 'pull_request',
        'github.event.workflow_run.head_repository.full_name': 'someone/portfolio',
      }),
      false,
    ],
    ['a push to main with SITE_LIVE false', ciRun({ 'vars.SITE_LIVE': 'false' }), false],
    ['a push to main with SITE_LIVE true', ciRun({}), true],
    [
      'a failed CI run for a push to main',
      ciRun({ 'github.event.workflow_run.conclusion': 'failure' }),
      false,
    ],
    ['a dispatch with SITE_LIVE true', dispatch('true'), true],
    ['a dispatch with SITE_LIVE false', dispatch('false'), false],
  ];

  it.each(cases)('Gate in the job condition: %s', (_name, context, expected) => {
    expect(evaluate(condition, context)).toBe(expected);
  });

  it('the evaluator catches an || slip', () => {
    const slipped = SPEC_CONDITION.replace(
      "vars.SITE_LIVE == 'true' &&",
      "vars.SITE_LIVE == 'true' ||",
    );
    expect(evaluate(slipped, ciRun({ 'vars.SITE_LIVE': 'false' }))).toBe(true);
  });
});

describe('deploy.yml: Least privilege and single deployment', () => {
  it('Permissions and concurrency', () => {
    expect(deploy.permissions).toEqual({ contents: 'read', pages: 'write', 'id-token': 'write' });
    expect(deployJob.permissions).toBeUndefined();
    const environment = deployJob.environment;
    expect(typeof environment === 'string' ? environment : environment?.name).toBe('github-pages');
    expect(deploy.concurrency?.group).toBe('pages');
  });

  it('CI still never deploys', () => {
    const ciJobs = Object.values(ci.jobs);
    for (const step of ciJobs.flatMap((job) => job.steps)) {
      expect(step.uses ?? '').not.toMatch(/pages/i);
    }
    for (const permissions of [ci.permissions, ...ciJobs.map((job) => job.permissions)]) {
      expect(permissions?.pages).toBeUndefined();
    }
  });
});
