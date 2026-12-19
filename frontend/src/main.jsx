import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './i18n/config.js';
import './index.css';

// Apply saved theme BEFORE React renders to avoid flash
const savedTheme = localStorage.getItem('YTGI_theme') || 'system';
const isDark =
  savedTheme === 'dark' ||
  (savedTheme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
document.documentElement.classList.toggle('dark', isDark);

// React to system theme changes when 'system' is selected
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if ((localStorage.getItem('YTGI_theme') || 'system') === 'system') {
    document.documentElement.classList.toggle('dark', e.matches);
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);