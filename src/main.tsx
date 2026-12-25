import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register strict Cache-First Service Worker for full offline mode & zero repeat bandwidth
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', {scope: '/'})
      .catch(() => {
        // Silent fail if blocked in restricted browsing contexts
      });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
