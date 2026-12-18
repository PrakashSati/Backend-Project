import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import App from './App.jsx';
import { AuthProvider } from './lib/auth.jsx';
import { ThemeProvider } from './lib/theme.jsx';
import { I18nProvider } from './lib/i18n.jsx';
import Preloader from './components/Preloader.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <I18nProvider>
        <BrowserRouter>
          <AuthProvider>
            <Preloader />
            <App />
            <Toaster
              position="top-center"
              richColors
              toastOptions={{ style: { fontFamily: "'Plus Jakarta Sans', sans-serif", borderRadius: '0.9rem' } }}
            />
          </AuthProvider>
        </BrowserRouter>
      </I18nProvider>
    </ThemeProvider>
  </React.StrictMode>
);
