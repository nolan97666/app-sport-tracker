import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { requestPersistentStorage } from './db/database';
import { startSync } from './sync/syncManager';
import { initTheme } from './theme/themeStore';
import './styles/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found');

// Colour theme chosen in the settings (default: Liquid Purple)
initTheme();

// Ask the browser to keep our data even under storage pressure (best effort)
void requestPersistentStorage();

// Online copy of the data, when the user is signed in
startSync();

// Safari only applies :active styles (touch feedback) when a touch listener exists
document.addEventListener('touchstart', () => {}, { passive: true });

// Offline support (HTTPS or localhost only, production builds only)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error: unknown) => console.warn('Mode hors ligne indisponible', error));
  });
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
