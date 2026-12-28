import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/i18n';
import App from '@/App';
import '@/index.css';
import { useTreatmentStore } from '@/store/useTreatmentStore';
import { applyTheme } from '@/utils/theme';

applyTheme(useTreatmentStore.getState().theme);

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
