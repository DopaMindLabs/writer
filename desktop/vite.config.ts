import { writerUiResolve } from '#writer-ui-config';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { buildInfo } from '../scripts/buildInfo.ts';

const localServer = { host: '127.0.0.1', port: 1420, strictPort: true };

export default defineConfig(({ mode }) => ({
  root: fileURLToPath(new URL('./ui', import.meta.url)),
  publicDir: false,
  // Keep the browser's router, cloud and test flags out of the bundled app.
  envDir: false,
  envPrefix: [],
  define: buildInfo(mode),
  plugins: [react()],
  resolve: { ...writerUiResolve, tsconfigPaths: true },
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
