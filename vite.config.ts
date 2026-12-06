import { defineConfig } from 'vite';
import { previewPort } from './scripts/preview-port.ts';

export default defineConfig({
  base: '/portfolio/',
  build: {
    outDir: 'dist',
  },
  // PW_PORT (default 4173); strictPort fails on a busy port instead of moving.
  preview: { port: previewPort(), strictPort: true },
});
