import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { SyncConfiguration } from 'writer-sync/core';
import '@/app/i18n';
import { App } from '@/app/App';
import { isTauri } from '@tauri-apps/api/core';
import { FileDownloadProvider } from '@/app/providers/FileDownloadProvider';
import { saveExport } from './saveExport';
import '@/app/fonts';
import '@/app/styles/index.css';
import '@/app/styles/tour.scss';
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
