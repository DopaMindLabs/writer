/// <reference types="node" />
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  // preview-smoke.spec.ts runs ONLY under playwright.preview.config.ts against a
  // live Vercel deployment: it drives browser-router paths (`/settings`) and
  // asserts the deployed CSP. The local suite uses the hash router and applies
  // no CSP header, so those flows cannot pass here.
  testIgnore: ['**/preview-smoke.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    process.env.CI ? ['github'] : ['list'],
    ['html', { open: 'never' }],
    [
      'monocart-reporter',
      {
        name: 'E2E coverage',
        outputFile: './e2e-coverage/index.html',
        coverage: {
          name: 'E2E coverage',
          entryFilter: (entry: { url?: string }) => {
            if (!entry.url) return false;
            return (
              entry.url.includes('localhost') &&
              (entry.url.includes('/assets/') ||
                entry.url.includes('/src/'))
            );
          },
          sourceFilter: (path: string) => {
            if (path.includes('node_modules/')) return false;
            if (!/(^|\/)src\//.test(path)) return false;
            if (path.endsWith('.d.ts')) return false;
            if (path.endsWith('.json')) return false;
            if (path.endsWith('.css')) return false;
            if (path.includes('src/db/schema')) return false;
            if (path.includes('src/data/templates/types')) return false;
            if (/(^|\/)src\/main\.tsx$/.test(path)) return false;
            if (path.includes('src/editor/')) return false;
            if (path.includes('src/test/')) return false;
            if (path.includes('src/tours/')) return false;
            // The reusable sync engine is a separate workspace with its own
            // suites (including a fixture consumer and the boundary gates), and
            // most of it cannot be driven from a browser at all: pairing, the
            // inbound codec and materialiser need a second device, and the
            // multi-provider branches need more than the one configured
            // provider. It is measured by `npm run test:run`, not from here —
            // the same treatment `src/editor/` and `src/tours/` already get.
            if (path.includes('packages/writer-sync/')) return false;
            if (path.includes('.test.')) return false;
            if (path.includes('__snapshots__')) return false;
            return true;
          },
          outputDir: './e2e-coverage',
          reports: [
            ['v8'],
            ['console-summary'],
            ['lcov'],
          ],
          onEnd: async (reportData: {
            summary?: Record<string, { pct?: number }>;
          }) => {
            const s = reportData.summary ?? {};
            const metrics = ['lines', 'statements', 'functions', 'branches'];
            const summary: Record<string, { pct: number }> = {};
            for (const metric of metrics) {
              const pct = s[metric]?.pct;
              if (typeof pct === 'number') summary[metric] = { pct };
            }
            const { writeFile, mkdir } = await import('node:fs/promises');
            await mkdir('./e2e-coverage', { recursive: true });
            await writeFile(
              './e2e-coverage/coverage-summary.json',
              `${JSON.stringify(summary, null, 2)}\n`,
            );
          },
        },
      },
    ],
  ],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Instant (non-animated) scrolling keeps the continuous reader's page jumps
    // deterministic, and matches the app's own honouring of the motion setting.
    reducedMotion: 'reduce',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          // A synthetic camera, auto-granted. The pairing scanner's camera path
          // is otherwise unreachable headlessly, and asserting only that it
          // reports "no camera" would leave the path users actually take
          // untested. The fake device emits a rolling pattern rather than a QR,
          // so scanning runs and finds nothing — which is the loop under test.
          args: [
            '--use-fake-device-for-media-stream',
            '--use-fake-ui-for-media-stream',
          ],
        },
      },
    },
  ],
  webServer: {
    command: 'npm run build:e2e && npm run preview:e2e',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
