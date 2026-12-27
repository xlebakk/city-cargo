import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import './styles.css';
import { StoreProvider } from './store';
import Office from './cargo/Office';
import App from './App';

const params = new URLSearchParams(location.search);
const office = location.pathname === '/admin' || params.has('cabinet')
  || (!params.has('home') && localStorage.getItem('cc-cabinet') === '1');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {office ? <Office /> : <StoreProvider><App /></StoreProvider>}
  </StrictMode>,
);
