import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { buildInfo } from '../scripts/buildInfo.ts';

const localServer = { host: '127.0.0.1', port: 1420, strictPort: true };

export default defineConfig(({ mode }) => ({
  root: fileURLToPath(new URL('./ui', import.meta.url)),
  publicDir: false,
  // Only public endpoints and explicit opt-in feature flags reach the native bundle.
  envDir: fileURLToPath(new URL('../', import.meta.url)),
  envPrefix: ['VITE_DEXIE_CLOUD_URL', 'VITE_CLOUD_SYNC_FLAG', 'VITE_ZOTERO_BROKER'],
  define: buildInfo(mode),
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  optimizeDeps: { exclude: ['@dopamindlabs/writer-pdf'] },
  server: {
    ...localServer,
    fs: { allow: [fileURLToPath(new URL('..', import.meta.url))] },
  },
  preview: localServer,
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsInlineLimit: (path) => /\.woff2?$/i.test(path) ? false : undefined,
  },
}));
