import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/styles.css';
import App from './App';
import { AppErrorBoundary } from './components/SharedUI';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);
