// The port `vite preview` serves the build on, shared with the browser tests'
// base URL so the two can't disagree. Runs in different worktrees on one machine
// each need a distinct `PW_PORT`; two runs in one worktree never work in
// parallel (shared dist/ and build lock), see AGENTS.md.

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
