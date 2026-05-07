import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ProcurementProvider } from './context/ProcurementContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProcurementProvider>
      <App />
    </ProcurementProvider>
  </StrictMode>,
);
