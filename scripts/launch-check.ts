// Launch readiness (SITE-024 part 4): `npm run launch:check`, run by hand before
// SITE_LIVE is switched on (docs/launch.md). Builds the site, runs the browser
// suite, the Lighthouse gate and the private-assets guard on dist/, then checks
// that dist/ has the files the launch needs and every local file
// dist/index.html links to. Exits non-zero on the first failure.
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { findMissingFiles, missingFilesReport, missingRequiredFiles } from './launch-files.ts';

const DIST = join(import.meta.dirname, '..', 'dist');

const STEPS = [
  'npm run build',
  'npm run test:e2e',
  'npm run test:lighthouse',
  // The private-assets guard checks dist/ when a build is present.
  'npx vitest run tests/unit/private-assets.test.ts',
];

function main(): number {
  for (const step of STEPS) {
    console.log(`\n▶ ${step}`);
    try {
      execSync(step, { stdio: 'inherit' });
    } catch {
      console.error(`\nLaunch check failed at: ${step}`);
      return 1;
    }
  }
  const missing = [...missingRequiredFiles(DIST), ...findMissingFiles(DIST)];
  const report = missingFilesReport([...new Set(missing)]);
  if (report) {
    console.error(`\nLaunch check failed: ${report}`);
    return 1;
  }
  console.log(
    '\nLaunch check passed: build, browser tests, Lighthouse, private assets, dist/ files.',
  );
  return 0;
}

process.exit(main());
