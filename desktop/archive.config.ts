import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';
import { desktop, web } from './archives/origins';

const server = {
  cwd: fileURLToPath(new URL('..', import.meta.url)),
  gracefulShutdown: { signal: 'SIGTERM' as const, timeout: 5000 },
  timeout: 180_000,
};
const webOptions = '--base / --outDir desktop/target/archive-tests/web';
const desktopOptions = '--config desktop/vite.config.ts';

export default defineConfig({
  testDir: './archives',
  outputDir: '../test-results/desktop-archives',
  timeout: 90_000,
  projects: [
    { name: 'webkit', use: { browserName: 'webkit' } },
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
  webServer: [
    {
      ...server,
      env: { VITE_ROUTER: 'hash', VITE_DEXIE_CLOUD_URL: '', VITE_CLOUD_SYNC_FLAG: '' },
      command: `vite build ${webOptions} && vite preview ${webOptions} --host ${web.hostname} --port ${web.port} --strictPort`,
      url: web.origin,
    },
    {
      ...server,
      command: `vite build ${desktopOptions} && vite preview ${desktopOptions} --port ${desktop.port}`,
      url: desktop.origin,
    },
  ],
});
