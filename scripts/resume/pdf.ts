// `npm run resume:pdf`: prints the public résumé print page to public/resume.pdf.
// `npm run resume:apply` (`--apply`): prints the Apply variant, with the phone
// from the untracked private file (private.ts), to
// out/apply/Robert-Efros-Resume.pdf (git-ignored). It reads the private file
// first and stops, writing nothing, when it is missing or invalid.
//
// Builds the site and the print page, serves the print page with its own
// `vite preview` on resumePort() (never file://: Chromium blocks Vite's
// crossorigin CSS and module there), prints it with headless Chromium to one
// A4 page, sets the title and author, and writes the file only when every
// check in pdf-checks.ts passes. Otherwise it exits non-zero, writing nothing.
//
// RESUME_TEST_OVERFLOW=1 appends paragraphs to the sheet before measuring, to
// check the overflow failure by hand.
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { resumeBaseUrl, resumePort } from '../preview-port.ts';
import { digitsPattern } from '../privacy/phone-guard.ts';
import { AUTHOR, pdfProblems, pdfText, TITLE } from './pdf-checks.ts';
import { privatePath, readPrivate } from './private.ts';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const APPLY = process.argv.includes('--apply');
const NAME = APPLY ? 'resume:apply' : 'resume:pdf';
const OUT_NAME = APPLY ? 'out/apply/Robert-Efros-Resume.pdf' : 'public/resume.pdf';
const OUT = join(repo, OUT_NAME);
const SHEET_HEIGHT = 1123;

function fail(message: string): never {
  console.error(`${NAME}: ${message}\n${OUT_NAME} was not written.`);
  process.exit(1);
}

function run(args: string[], env: NodeJS.ProcessEnv = process.env): void {
  const result = spawnSync(args[0], args.slice(1), { cwd: repo, stdio: 'inherit', env });
  if (result.status !== 0) fail(`${args.join(' ')} failed`);
}

/** Builds the site and the public print page; for apply, then the Apply print page. */
function build(): void {
  run(['npm', 'run', 'build']);
  if (APPLY) {
    const vite = join(repo, 'node_modules', '.bin', 'vite');
    run([vite, 'build', '-c', 'vite.resume.config.ts'], {
      ...process.env,
      RESUME_VARIANT: 'apply',
    });
  }
}

/** Starts the résumé preview and resolves once Vite says it is listening. */
function startPreview(port: number): Promise<ChildProcess> {
  const vite = join(repo, 'node_modules', '.bin', 'vite');
  const child = spawn(vite, ['preview', '-c', 'vite.resume.config.ts', '--bypass-lock'], {
    cwd: repo,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, RESUME_VARIANT: APPLY ? 'apply' : 'public' },
  });
  return new Promise((resolve, reject) => {
    let output = '';
    const onData = (chunk: Buffer) => {
      output += chunk.toString();
      // Wait for Vite's own line instead of polling: on WSL2 a connect to a
      // closed localhost port hangs.
      if (output.includes(`:${port}/`)) resolve(child);
    };
    child.stdout?.on('data', onData);
    child.stderr?.on('data', onData);
    child.on('exit', (code) =>
      reject(
        new Error(
          `the résumé preview on port ${port} stopped (exit ${code}); is the port busy?\n${output}`,
        ),
      ),
    );
  });
}

async function print(url: string): Promise<Uint8Array> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 794, height: SHEET_HEIGHT } });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    if (process.env.RESUME_TEST_OVERFLOW === '1') {
      await page.evaluate(() => {
        const sheet = document.querySelector('.s-sheet');
        for (let i = 0; i < 12; i++) {
          const p = document.createElement('p');
          p.className = 'hx-cv__p';
          p.textContent = `Overflow test paragraph ${i + 1}: extra text that does not fit the sheet.`;
          sheet?.append(p);
        }
      });
    }
    const height = await page.locator('.s-sheet').evaluate((el) => el.scrollHeight);
    if (height > SHEET_HEIGHT) {
      throw new Error(
        `the résumé is longer than one page: its content is ${height}px, the sheet ${SHEET_HEIGHT}px. Shorten the copy (through design).`,
      );
    }
    return await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  } finally {
    await browser.close();
  }
}

async function main(): Promise<void> {
  let phone: string | null = null;
  if (APPLY) {
    try {
      phone = readPrivate(privatePath());
    } catch (error) {
      fail((error as Error).message);
    }
  }
  const port = resumePort();
  build();
  let preview: ChildProcess | undefined;
  try {
    preview = await startPreview(port);
    const printed = await print(resumeBaseUrl());
    const pdf = await PDFDocument.load(printed, { updateMetadata: false });
    pdf.setTitle(TITLE);
    pdf.setAuthor(AUTHOR);
    const bytes = await pdf.save();
    const problems = await pdfProblems(await PDFDocument.load(bytes), bytes, { phone: APPLY });
    if (phone && !digitsPattern(phone).test(await pdfText(bytes))) {
      problems.push('the apply résumé text does not contain the phone');
    }
    if (problems.length) throw new Error(`the PDF fails its checks:\n- ${problems.join('\n- ')}`);
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(OUT, bytes);
    console.log(
      APPLY
        ? `${NAME}: wrote ${OUT_NAME} (${bytes.length} bytes). It holds the phone: never commit or publish it.`
        : `${NAME}: wrote ${OUT_NAME} (${bytes.length} bytes). Commit it.`,
    );
  } catch (error) {
    console.error(`${NAME}: ${(error as Error).message}\n${OUT_NAME} was not written.`);
    process.exitCode = 1;
  } finally {
    preview?.kill();
  }
}

await main();
