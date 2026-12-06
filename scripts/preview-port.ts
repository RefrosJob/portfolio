// The port `vite preview` serves the build on, shared with the browser tests'
// base URL so the two can't disagree. Set `PW_PORT` to run several browser-test
// runs on one machine at once.

type Env = Record<string, string | undefined>;

export const DEFAULT_PREVIEW_PORT = 4173;

export function previewPort(env: Env = process.env): number {
  const value = env.PW_PORT;
  if (value === undefined || value === '') return DEFAULT_PREVIEW_PORT;
  const port = /^\d+$/.test(value) ? Number(value) : Number.NaN;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PW_PORT must be a port number from 1 to 65535, got "${value}"`);
  }
  return port;
}

export function previewBaseUrl(env: Env = process.env): string {
  return `http://localhost:${previewPort(env)}/portfolio/`;
}
