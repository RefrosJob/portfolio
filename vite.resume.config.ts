import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { resumePort } from './scripts/preview-port.ts';
import { fillSlots } from './scripts/resume/fill-slots.ts';
import { extractFacts } from './scripts/resume/site-facts.ts';

// The résumé print page (resume/), built into build/resume/ after the site:
// its data-cv slots are filled from the built site (dist/index.html), so the
// site is the one content source. Never deployed. Always opened over http from
// `vite preview -c vite.resume.config.ts` (Chromium blocks Vite's crossorigin
// CSS and module over file://), on resumePort().

const repo = dirname(fileURLToPath(import.meta.url));

function siteFacts(): Plugin {
  return {
    name: 'resume-site-facts',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const site = join(repo, 'dist', 'index.html');
        let siteHtml: string;
        try {
          siteHtml = readFileSync(site, 'utf8');
        } catch {
          throw new Error(
            `The résumé takes its facts from the built site, but ${site} is missing: build the site first (npm run build builds both).`,
          );
        }
        return fillSlots(html, extractFacts(siteHtml));
      },
    },
  };
}

export default defineConfig({
  root: join(repo, 'resume'),
  base: './',
  publicDir: false,
  plugins: [siteFacts()],
  build: {
    // Vite resolves outDir against root, so it is given from the repo.
    outDir: join(repo, 'build', 'resume'),
    emptyOutDir: true,
  },
  // RESUME_PORT, else PW_PORT + 7 (default 4180); strictPort fails on a busy port.
  preview: { port: resumePort(), strictPort: true },
});
