import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { resumeBaseUrl } from '../../scripts/preview-port.ts';
import { pdfText } from '../../scripts/resume/pdf-checks.ts';
import { expect, test } from './support/fixtures';

// The committed public résumé PDF (RESUME-006 part 3): served by the site and
// current with the print page. Desktop only: neither depends on the viewport.

test.skip(() => test.info().project.name !== 'desktop', 'not viewport-dependent');

const PDF = join(import.meta.dirname, '..', '..', 'public', 'resume.pdf');

test('Served by the site', async ({ request, baseURL }) => {
  const response = await request.get('resume.pdf');
  expect(new URL(response.url()).pathname).toBe(`${new URL(baseURL ?? '').pathname}resume.pdf`);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(/^application\/pdf/);
});

test('Not stale', async ({ page }) => {
  await page.goto(resumeBaseUrl());
  await page.evaluate(() => document.fonts.ready);
  // The decorative monogram (aria-hidden) is drawn after the text in the PDF,
  // so it is compared apart from the reading text.
  const { text, decorative } = await page.locator('.s-sheet').evaluate((sheet) => {
    const hidden = Array.from(sheet.querySelectorAll<HTMLElement>('[aria-hidden="true"]'));
    const decorative = hidden.map((el) => el.textContent ?? '');
    for (const el of hidden) el.style.display = 'none';
    // biome-ignore lint/performance/useDomNodeTextContent: the rendered text (CSS-uppercased headings) is what the PDF holds.
    const text = (sheet as HTMLElement).innerText;
    for (const el of hidden) el.style.removeProperty('display');
    return { text, decorative };
  });

  const compact = (s: string) => s.replace(/\s+/g, '');
  let pdf = compact(await pdfText(new Uint8Array(readFileSync(PDF))));
  for (const d of decorative.map(compact)) {
    if (pdf.endsWith(d)) pdf = pdf.slice(0, -d.length);
    else if (pdf.startsWith(d)) pdf = pdf.slice(d.length);
  }
  expect(
    pdf,
    'public/resume.pdf is stale: its text differs from the print page. Run `npm run resume:pdf` and commit public/resume.pdf.',
  ).toBe(compact(text));
});
