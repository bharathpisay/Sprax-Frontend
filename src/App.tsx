import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { SmoothScrollProvider } from './lib/smooth-scroll';
import { TransitionProvider } from './components/layout/PageTransition';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Backdrop } from './components/system/Backdrop';
import { Cursor } from './components/system/Cursor';
import { RevealManager } from './components/system/RevealManager';
import { useDocumentMeta } from './lib/use-meta';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Services } from './pages/Services';
import { ServiceDetail } from './pages/ServiceDetail';
import { Products } from './pages/Products';
import { ProductDetail } from './pages/ProductDetail';
import { Approach } from './pages/Approach';
import { Contact } from './pages/Contact';
import { Privacy } from './pages/Privacy';
import { NotFound } from './pages/NotFound';

/** Opening veil shown on every full page load. The home page hands it off to its
 *  emblem intro (HomeStage); every other page draws the gold line once and fades. */
function IntroVeil() {
  useEffect(() => {
    const html = document.documentElement;
    const home = (location.pathname.replace(/\/+$/, '') || '/') === '/';
    if (home || html.getAttribute('data-intro') !== 'pending') return;
    const fade = window.setTimeout(() => html.setAttribute('data-intro', 'playing'), 1100);
    const done = window.setTimeout(() => html.removeAttribute('data-intro'), 1500);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(done);
      if (html.getAttribute('data-intro') === 'playing') html.removeAttribute('data-intro');
    };
  }, []);
  return (
    <div className="intro-veil" aria-hidden="true">
      <span className="intro-veil__line" />
    </div>
  );
}

function Shell() {
  const { pathname } = useLocation();
  useDocumentMeta(pathname);
  return (
    <>
      <IntroVeil />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Backdrop />
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/approach" element={<Approach />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Cursor />
      <RevealManager />
    </>
  );
}

export function App() {
  return (
    <SmoothScrollProvider>
      <TransitionProvider>
        <Shell />
      </TransitionProvider>
    </SmoothScrollProvider>
  );
}
