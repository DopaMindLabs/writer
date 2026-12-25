import { defaultClientConditions } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { conditions: ['writer-source', ...defaultClientConditions] },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./test/setupDom.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'test/**/*.test.{ts,tsx}'],
    clearMocks: true,
    restoreMocks: true,
  },
});
