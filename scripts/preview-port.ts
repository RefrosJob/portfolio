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

/** The résumé preview's offset from the site's preview port (4173 + 7 = 4180). */
export const RESUME_PORT_OFFSET = 7;

/**
 * The port `vite preview -c vite.resume.config.ts` serves the résumé print page
 * on: `RESUME_PORT` when set (1024–65535), otherwise the site's preview port
 * plus 7, so each `PW_PORT` gets its own résumé port. Everything that serves or
 * opens the print page reads it here, never a literal port.
 */
export function resumePort(env: Env = process.env): number {
  const value = env.RESUME_PORT;
  if (value !== undefined && value !== '') {
    const port = /^\d+$/.test(value) ? Number(value) : Number.NaN;
    if (!Number.isInteger(port) || port < 1024 || port > 65535) {
      throw new Error(`RESUME_PORT must be a port number from 1024 to 65535, got "${value}"`);
    }
    return port;
  }
  const site = previewPort(env);
  const port = site + RESUME_PORT_OFFSET;
  if (port > 65535) {
    throw new Error(
      `The résumé preview port is PW_PORT + ${RESUME_PORT_OFFSET} = ${port}, above 65535 (PW_PORT="${env.PW_PORT}"); set a lower PW_PORT or set RESUME_PORT`,
    );
  }
  return port;
}

export function resumeBaseUrl(env: Env = process.env): string {
  return `http://localhost:${resumePort(env)}/`;
}
