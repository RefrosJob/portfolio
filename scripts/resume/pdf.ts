// `npm run resume:pdf`: prints the public résumé print page to public/resume.pdf.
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
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { resumeBaseUrl, resumePort } from '../preview-port.ts';
import { AUTHOR, pdfProblems, TITLE } from './pdf-checks.ts';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(repo, 'public', 'resume.pdf');
const SHEET_HEIGHT = 1123;

function fail(message: string): never {
  console.error(`resume:pdf: ${message}\npublic/resume.pdf was not written.`);
  process.exit(1);
}

function build(): void {
  const result = spawnSync('npm', ['run', 'build'], { cwd: repo, stdio: 'inherit' });
  if (result.status !== 0) fail('npm run build failed');
}

/** Starts the résumé preview and resolves once Vite says it is listening. */
function startPreview(port: number): Promise<ChildProcess> {
  const vite = join(repo, 'node_modules', '.bin', 'vite');
  const child = spawn(vite, ['preview', '-c', 'vite.resume.config.ts', '--bypass-lock'], {
    cwd: repo,
    stdio: ['ignore', 'pipe', 'pipe'],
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
    const problems = await pdfProblems(await PDFDocument.load(bytes), bytes);
    if (problems.length) throw new Error(`the PDF fails its checks:\n- ${problems.join('\n- ')}`);
    writeFileSync(OUT, bytes);
    console.log(`resume:pdf: wrote public/resume.pdf (${bytes.length} bytes). Commit it.`);
  } catch (error) {
    console.error(`resume:pdf: ${(error as Error).message}\npublic/resume.pdf was not written.`);
    process.exitCode = 1;
  } finally {
    preview?.kill();
  }
}

await main();
