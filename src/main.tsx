import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { hydrateFromStorage } from './state/persistence.ts';
import './styles.css';

// Read last visit's state before anything renders and before any tool can run,
// so a returning agent's very first get_readiness call already has a baseline.
hydrateFromStorage();

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Missing #root element');

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
