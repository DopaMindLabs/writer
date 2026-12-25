/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { buildInfo } from './scripts/buildInfo.ts';
import { vercelHeaders } from './scripts/vite-plugin-vercel-headers.ts';

/**
 * Installable PWA with a prompt-based update flow. The generated service
 * worker precaches the whole build — the data layer is already local-first in
 * IndexedDB, so precaching the shell is all offline needs. `registerType:
 * 'prompt'` means a new build is never activated behind the writer's back
 * (tabs share one origin; a silent swap would mix chunk versions mid-session);
 * the update banner applies it explicitly. No runtime caching rules: Dexie
 * Cloud fetch/websocket traffic passes straight through to the network.
 * `start_url`/`scope`/icon paths are relative so the one config serves both
 * deploy bases (`/writer/` on GitHub Pages, `/` on Vercel).
 */
const pwaPlugin = () =>
  VitePWA({
    registerType: 'prompt',
    includeAssets: [
      'favicon.svg',
      'icon.svg',
      'icon-maskable.svg',
      'icon-monochrome.svg',
      'apple-touch-icon.png',
    ],
    manifest: {
      id: './',
      name: 'LIpsum Writer',
      short_name: 'LIpsum',
      description:
        'A clutter-free space for long-form writing — fiction, research, essays, journals.',
      start_url: './',
      scope: './',
      display: 'standalone',
      background_color: '#ffffff',
      theme_color: '#111111',
      icons: [
        {
          src: 'icon.svg',
          sizes: 'any',
          type: 'image/svg+xml',
          purpose: 'any',
        },
        {
          src: 'pwa-192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: 'pwa-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: 'icon-maskable.svg',
          sizes: 'any',
          type: 'image/svg+xml',
          purpose: 'maskable',
        },
        {
          src: 'pwa-maskable-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
        {
          src: 'icon-monochrome.svg',
          sizes: 'any',
          type: 'image/svg+xml',
          purpose: 'monochrome',
        },
      ],
    },
    workbox: {
      globPatterns: ['**/*.{js,mjs,css,html,svg,png,woff,woff2,wasm}'],
      navigateFallback: 'index.html',
      // The single app chunk (Lexical + Yjs + React) is ~5.5 MB — above
      // Workbox's 2 MiB default. Offline is the point of the precache, so the
      // shell chunk must be admitted; 8 MiB leaves headroom without silently
      // swallowing a future runaway bundle.
      maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
    },
    devOptions: { enabled: false },
  });

// Keep the installed PWA's icon URLs stable and precache only the selected mark.
const webIconDirectory = () => {
  const prefix = 'monogram-';
  const asset = createRequire(import.meta.url).resolve(`@dopamindlabs/writer-ui/icons/web/${prefix}icon.svg`);
  const source = dirname(asset);
  const publicDir = join('node_modules', '.cache', 'writer-icons');
  mkdirSync(publicDir, { recursive: true });
  for (const file of readdirSync(source)) {
    if (file.startsWith(prefix)) {
      copyFileSync(join(source, file), join(publicDir, file.slice(prefix.length)));
    }
  }
  return publicDir;
};

export default defineConfig(({ command, mode }) => ({
  publicDir: webIconDirectory(),
  define: buildInfo(mode),
  base:
    command === 'build'
      ? process.env.VITE_BASE ?? '/writer/'
      : process.env.VITE_BASE ?? '/',
  plugins: [react(), pwaPlugin(), vercelHeaders()],
  resolve: {
    conditions: ['module', 'browser', 'development|production'],
    mainFields: ['browser', 'module', 'main'],
    tsconfigPaths: true,
  },
  server: {
    port: 5173,
  },
  build: {
    // Deployed font-src only permits same-origin URLs, including small subsets.
    assetsInlineLimit: (path) => /\.woff2?$/i.test(path) ? false : undefined,
    sourcemap: process.env.VITE_E2E === '1',
  },
  preview: {
    port: 4173,
  },
  optimizeDeps: { exclude: ['@dopamindlabs/writer-pdf'] },
  test: {
    server: { deps: { inline: ['@dopamindlabs/writer-pdf', '@dopamindlabs/writer-ui'] } },
    globals: true,
    // `virtual:pwa-register` exists only inside a vite-plugin-pwa build; unit
    // tests resolve it to a stub so the suite stays hermetic.
    alias: {
      // jsdom has no asset server. Let fetch load the real parser bytes from a data URL.
      '@retorquere/bibtex-parser/bibtex_parser_bg.wasm?url':
        '@retorquere/bibtex-parser/bibtex_parser_bg.wasm?url&inline',
      'virtual:pwa-register': new URL(
        './src/shared/testing/mocks/pwaRegisterStub.ts',
        import.meta.url,
      ).pathname,
    },
    // Keep the suite hermetic: a developer's `.env.local` cloud-sync gates must
    // never leak into tests. Cases that need them stub the values explicitly.
    // The device-registry windows are shortened to seconds in a local .env.local
    // so the reclaim can be exercised by hand; the suite must still see the
    // shipped defaults.
    env: {
      VITE_DEXIE_CLOUD_URL: '',
      VITE_CLOUD_SYNC_FLAG: '',
      VITE_DEVICE_REFRESH_SECONDS: '',
      VITE_DEVICE_STALE_SECONDS: '',
    },
    reporter: process.env.CI ? 'verbose' : 'default',
    css: false,
    projects: [
      {
        extends: true,
        test: {
          name: 'writer',
          environment: 'jsdom',
          setupFiles: ['./src/shared/testing/setup.ts'],
          include: ['src/**/*.test.{ts,tsx}'],
        },
      },
      ...readdirSync(new URL('./packages', import.meta.url), { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map(({ name }) => ({
          extends: true,
          test: {
            name,
            environment: 'node',
            include: [`packages/${name}/{src,test}/**/*.test.{ts,tsx}`],
          },
        })),
    ],
    outputDiffLines: 50,
    clearMocks: true,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      // The app and every workspace package. A package measured nowhere is a
      // package whose regressions reach a human before they reach CI.
      include: ['src/**/*.{ts,tsx}', 'packages/*/src/**/*.{ts,tsx}'],
      exclude: [
        '**/*.d.ts',
        'packages/*/src/**/*.test.{ts,tsx}',
        'packages/*/src/**/*.types.ts',
        'packages/*/src/**/*.stories.{ts,tsx}',
        'src/core/database/schema.ts',
        'src/features/templates/data/types.ts',
        'src/main.tsx',
        'src/editor/*.{ts,tsx}',
        'src/editor/{commands,nodes,plugins,serialization,utils}/**',
        'src/editor/theme/editorTheme.ts',
        'src/features/onboarding/tours/driver-setup.ts',
        'src/shared/testing/**',
        'src/**/*.test.{ts,tsx}',
        'src/**/*.stories.{ts,tsx}',
        // Test-support data, no different from `src/shared/testing/**` — measuring it
        // rewards writing fixtures over covering the code they exercise.
        'src/**/*.fixture.{ts,tsx}',
        'src/**/__snapshots__/**',
      ],
      thresholds: {
        lines: 98.2,
        statements: 97.09,
        functions: 96.73,
        branches: 92.01,
      },
    },
  },
}));
