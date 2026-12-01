import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// base "./" makes the build work at https://<user>.github.io/<repo>/ (and any other sub-path).
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx}'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx'],
      reporter: ['text', 'html', 'json-summary'],
    },
  },
});
