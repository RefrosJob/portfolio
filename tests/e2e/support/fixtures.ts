import { test as base, expect } from '@playwright/test';

export type PageProblems = {
  /** Console messages of type `error` and uncaught page errors. */
  consoleErrors: string[];
  /** Requests that failed or answered with a status of 400 or higher. */
  failedRequests: string[];
};

/**
 * `test` with a `problems` fixture that collects console errors, page errors
 * and failed requests for the whole test. Every spec imports `test` from here.
 */
export const test = base.extend<{ problems: PageProblems }>({
  problems: async ({ page }, use) => {
    const problems: PageProblems = { consoleErrors: [], failedRequests: [] };
    page.on('console', (msg) => {
      if (msg.type() === 'error') problems.consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => problems.consoleErrors.push(err.message));
    page.on('requestfailed', (req) =>
      problems.failedRequests.push(`${req.url()} (${req.failure()?.errorText ?? 'failed'})`),
    );
    page.on('response', (res) => {
      if (res.status() >= 400) problems.failedRequests.push(`${res.url()} (${res.status()})`);
    });
    await use(problems);
  },
});

export { expect };
