import { defineConfig, devices } from '@playwright/test';
import { previewBaseUrl, resumeBaseUrl } from './scripts/preview-port.ts';

// The browser tests always run against the production build served by
// `vite preview`, so base-path and asset bugs show up here. Its port is
// `PW_PORT` (default 4173). Parallel runs need separate worktrees (they share
// dist/ and Vite's build lock) and a distinct `PW_PORT` each; see AGENTS.md.
const baseURL = previewBaseUrl();

// `npm run test:live` (PW_LIVE=1): only then is there a `live` project, run by
// hand against the published site after a deploy (docs/launch.md), with no
// local server. `test:e2e` and CI never see it.
const live = process.env.PW_LIVE === '1';
const LIVE_URL = 'https://refrosjob.github.io/portfolio/';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'phone',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    ...(live
      ? [
          {
            name: 'live',
            testDir: 'tests/live',
            use: {
              ...devices['Desktop Chrome'],
              viewport: { width: 1440, height: 900 },
              baseURL: LIVE_URL,
            },
          },
        ]
      : []),
  ],
  // The site first: its `npm run build` also builds the résumé print page into
  // build/resume/, which the second server (RESUME_PORT, else PW_PORT + 7)
  // serves once the first is up.
  webServer: live
    ? undefined
    : [
        {
          command: 'npm run build && npm run preview',
          // WSL2 mirrored networking: a closed 127.0.0.1 port hangs; use localhost.
          url: baseURL,
          reuseExistingServer: false,
          timeout: 120_000,
        },
        {
          command: 'npm run preview:resume',
          url: resumeBaseUrl(),
          reuseExistingServer: false,
          timeout: 60_000,
        },
      ],
});
