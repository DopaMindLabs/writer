import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { SyncConfiguration } from 'writer-sync/core';
import '@/i18n';
import { App } from '@/App';
import { isTauri } from '@tauri-apps/api/core';
import { FileDownloadProvider } from '@/components/chrome/FileDownloadProvider';
import { saveExport } from './saveExport';
import '@/fonts';
import '@/index.css';
import 'driver.js/dist/driver.css';

const localOnly: SyncConfiguration = { providers: [] };
const root = document.getElementById('root');
if (!root) throw new Error('#root not found');

const app = <App syncConfiguration={localOnly} />;
createRoot(root).render(
  <StrictMode>
    {isTauri() ? <FileDownloadProvider save={saveExport}>{app}</FileDownloadProvider> : app}
  </StrictMode>,
);
