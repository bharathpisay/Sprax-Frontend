import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@fontsource-variable/archivo/standard.css';
import '@fontsource-variable/geist-mono';
import '../shared/styles/tokens.css';
import '../shared/styles/base.css';
import '../shared/styles/type.css';
import '../shared/styles/ui.css';
import { App } from './App';
import { startPointerTracking } from '../shared/lib/pointer';
import { ROUTES } from '../shared/content/seo';

startPointerTracking();

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

/* Prerendered pages hydrate. Markup is only reused when it was rendered for this
   route (a host's SPA fallback may serve the home page for any path); otherwise,
   and on the dev server, the app renders fresh. */
const here = location.pathname.replace(/\/+$/, '') || '/';
const rendered = root.dataset.route;
const matches = rendered === here || (rendered === '/404' && !ROUTES.includes(here));
if (root.firstElementChild && matches) {
  hydrateRoot(root, app);
} else {
  root.textContent = '';
  createRoot(root).render(app);
}
