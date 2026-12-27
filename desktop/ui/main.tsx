import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { peerOnlySyncConfiguration } from '@/lib/writerSyncIntegration/writerSyncConfiguration';
import '@/i18n';
import { App } from '@/App';
import { isTauri } from '@tauri-apps/api/core';
import { FileDownloadProvider } from '@/components/chrome/FileDownloadProvider';
import { saveExport } from './saveExport';
import '@/fonts';
import '@/index.css';
import 'driver.js/dist/driver.css';

declare const __MAC_DEVICE_SYNC__: boolean;
const sync = __MAC_DEVICE_SYNC__ ? peerOnlySyncConfiguration() : { providers: [] };
const root = document.getElementById('root');
if (!root) throw new Error('#root not found');

const app = <App syncConfiguration={sync} />;
createRoot(root).render(
  <StrictMode>
    {isTauri() ? <FileDownloadProvider save={saveExport}>{app}</FileDownloadProvider> : app}
  </StrictMode>,
);
