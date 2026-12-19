import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';
import './lightFix.css';
createRoot(document.getElementById('root')).render(<React.StrictMode>{import.meta.env.VITE_PREVIEW ? <MemoryRouter><App /></MemoryRouter> : <BrowserRouter><App /></BrowserRouter>}</React.StrictMode>);

if ('serviceWorker' in navigator && import.meta.env.PROD && !import.meta.env.VITE_PREVIEW) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
