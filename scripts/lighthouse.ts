// The Lighthouse gate (SITE-024 part 3): `npm run test:lighthouse`.
// Builds the site, serves dist/ with its own `vite preview` on PW_PORT (default
// 4173; strictPort, never an already running server), runs mobile Lighthouse
// three times in Playwright's Chromium, prints the medians and exits non-zero
// below the bar in scripts/lighthouse-score.ts. Parallel runs need separate
// worktrees (shared dist/), see AGENTS.md.
import { execSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { type PreviewServer, preview } from 'vite';
import {
  CATEGORIES,
  checkThresholds,
  formatTable,
  medianScores,
  type Scores,
} from './lighthouse-score.ts';
import { previewBaseUrl, previewPort } from './preview-port.ts';

const RUNS = 3;

async function startPreview(port: number): Promise<PreviewServer> {
  try {
    // vite.config.ts sets the port from PW_PORT and strictPort: a busy port throws.
    return await preview({ logLevel: 'error' });
  } catch (err) {
    throw new Error(
      `Port ${port} is busy (or the preview failed to start): stop whatever listens there or set PW_PORT. ${(err as Error).message}`,
    );
  }
}

async function measure(url: string): Promise<Scores[]> {
  // An explicit profile dir. Under WSL chrome-launcher assumes a Windows Chrome
  // and passes a Windows-style --user-data-dir, which the Linux Chromium creates,
  // literally named, in the working directory; Chromium takes the last value of
  // a repeated switch, so the Linux path in chromeFlags wins.
  const userDataDir = mkdtempSync(join(tmpdir(), 'portfolio-lighthouse-'));
  const chrome = await chromeLauncher.launch({
    chromePath: chromium.executablePath(),
    userDataDir,
    // Playwright's Chromium runs without the sandbox too; CI runners can't provide it.
    chromeFlags: ['--headless=new', '--no-sandbox', `--user-data-dir=${userDataDir}`],
  });
  try {
    const runs: Scores[] = [];
    for (let i = 1; i <= RUNS; i++) {
      // Lighthouse's default config is the mobile form factor with simulated throttling.
      const result = await lighthouse(url, {
        port: chrome.port,
        output: 'json',
        logLevel: 'error',
        onlyCategories: [...CATEGORIES],
      });
      if (!result) throw new Error(`Lighthouse run ${i} returned no result`);
      if (result.lhr.runtimeError) {
        throw new Error(`Lighthouse run ${i}: ${result.lhr.runtimeError.message}`);
      }
      const scores = {} as Scores;
      for (const category of CATEGORIES) {
        scores[category] = result.lhr.categories[category]?.score ?? 0;
      }
      runs.push(scores);
      console.log(`run ${i}/${RUNS} done`);
    }
    return runs;
  } finally {
    chrome.kill();
    rmSync(userDataDir, { recursive: true, force: true });
  }
}

async function main(): Promise<number> {
  const port = previewPort();
  const url = previewBaseUrl();

  execSync('npm run build', { stdio: 'inherit' });

  const server = await startPreview(port);
  try {
    console.log(`Lighthouse on ${url} (${RUNS} runs, mobile)`);
    const runs = await measure(url);
    const medians = medianScores(runs);
    console.log(formatTable(runs, medians));
    const result = checkThresholds(medians);
    if (!result.pass) {
      console.error(`Lighthouse gate failed:\n  ${result.failures.join('\n  ')}`);
      return 1;
    }
    console.log('Lighthouse gate passed.');
    return 0;
  } finally {
    await server.close();
  }
}

main().then(
  (code) => process.exit(code),
  (err: unknown) => {
    console.error((err as Error).message);
    process.exit(1);
  },
);
