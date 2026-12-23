import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:1420';

export default defineConfig({
  testDir: './tests',
  outputDir: '../test-results/desktop',
  use: { baseURL },
  projects: [
    { name: 'webkit', use: { browserName: 'webkit' } },
    { name: 'chromium', use: { browserName: 'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH} } },
  ],
  webServer: {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    command: 'vite preview --config desktop/vite.config.ts',
    url: baseURL,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
});
