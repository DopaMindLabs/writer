import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/app/i18n';
import { registerPwa } from '@/core/pwa/registerPwa';
import { App } from '@/app/App';
import { installPeerLinkSeam } from '@/core/sync/adapters/peerLinkSeam';
import '@/app/fonts';
import '@/app/styles/index.css';
import '@/app/styles/tour.scss';
import 'driver.js/dist/driver.css';

// Self-gating to dev and E2E builds; a production bundle installs nothing.
installPeerLinkSeam();

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('#root not found');

createRoot(rootEl).render(
  <StrictMode>
    <App registerPwa={registerPwa} />
  </StrictMode>,
);
