import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { SmoothScrollProvider } from '../shared/lib/smooth-scroll';
import { opensOnHero, TransitionProvider } from '../shared/layout/PageTransition';
import { introLeft, PAGE_INTRO } from '../shared/lib/intro';
import { Header } from '../shared/layout/Header';
import { Footer } from '../shared/layout/Footer';
import { Backdrop } from '../shared/system/Backdrop';
import { Cursor } from '../shared/system/Cursor';
import { RevealManager } from '../shared/system/RevealManager';
import { useDocumentMeta } from '../shared/lib/use-meta';
import { Home } from '../features/home/Home';
import { About } from '../features/about/About';
import { Services } from '../features/services/Services';
import { ServiceDetail } from '../features/services/ServiceDetail';
import { Products } from '../features/products/Products';
import { ProductDetail } from '../features/products/ProductDetail';
import { Approach } from '../features/approach/Approach';
import { Contact } from '../features/contact/Contact';
import { Privacy } from '../features/privacy/Privacy';
import { NotFound } from '../features/not-found/NotFound';

/** Opening veil shown on every full page load. The home page hands it off to its
 *  emblem intro (HomeStage); every other page, and a home page reloaded further
 *  down, draws the gold line once and fades. */
function IntroVeil() {
  useEffect(() => {
    const html = document.documentElement;
    const home = (location.pathname.replace(/\/+$/, '') || '/') === '/';
    if ((home && opensOnHero()) || html.getAttribute('data-intro') !== 'pending') return;
    const end = introLeft(PAGE_INTRO, 0.3) * 1000;
    const fade = window.setTimeout(() => html.setAttribute('data-intro', 'playing'), end - 300);
    const done = window.setTimeout(() => html.removeAttribute('data-intro'), end);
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
