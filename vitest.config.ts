import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    // Vitest blanks CSS modules by default; the design-system tests read CSS with `?raw`.
    css: { include: [/\.css\?raw$/] },
  },
});
