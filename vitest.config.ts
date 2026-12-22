import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const jsonOutputFile = process.env.VITEST_JSON_OUTPUT;

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}', 'worker/**/*.{test,spec}.ts'],
    css: true,
    reporters: jsonOutputFile ? ['default', 'json'] : ['default'],
    outputFile: jsonOutputFile ? { json: jsonOutputFile } : undefined,
  },
});
