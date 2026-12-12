import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { SyncConfiguration } from 'writer-sync/core';
import '@/i18n';
import { App } from '@/App';
import '@/fonts';
import '@/index.css';
import 'driver.js/dist/driver.css';

const localOnly: SyncConfiguration = { providers: [] };
const root = document.getElementById('root');
if (!root) throw new Error('#root not found');

createRoot(root).render(
  <StrictMode>
    <App syncConfiguration={localOnly} />
  </StrictMode>,
);
