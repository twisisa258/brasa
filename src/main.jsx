import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
/* Item 16/17: fontes servidas por nós (sem pedido a Google Fonts), só os pesos usados, font-display: swap */
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/playfair-display/latin-500.css';
import '@fontsource/playfair-display/latin-500-italic.css';
import '@fontsource/playfair-display/latin-600.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/flow.css';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { Providers } from './hooks/Providers.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <Providers><App /></Providers>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
);
