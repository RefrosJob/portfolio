import { defineConfig, devices } from '@playwright/test';
import { previewBaseUrl } from './scripts/preview-port.ts';

// The browser tests always run against the production build served by
// `vite preview`, so base-path and asset bugs show up here. Its port is
// `PW_PORT` (default 4173), so parallel runs on one machine don't collide.
const baseURL = previewBaseUrl();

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
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    // WSL2 mirrored networking: a closed 127.0.0.1 port hangs; use localhost.
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
