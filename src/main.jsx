import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/gabarito/wght.css';
import '@fontsource-variable/figtree/wght.css';
import './index.css';
import App from './App.jsx';
import GardeFou from './composants/GardeFou.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GardeFou>
      <App />
    </GardeFou>
  </StrictMode>,
);
