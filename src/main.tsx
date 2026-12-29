import {StrictMode, type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { GalleryPage } from './pages/GalleryPage';
import { SubmitPage } from './pages/SubmitPage';
import './index.css';

const fromQuery = new URLSearchParams(window.location.search).get('path');
const path = (fromQuery || window.location.pathname).replace(/\/$/, '') || '/';
const routes: Record<string, ReactNode> = {
  '/gallery': <GalleryPage />,
  '/submit': <SubmitPage />,
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {routes[path] ?? <App />}
  </StrictMode>,
);
