import { useEffect } from 'react';
import { useLocation } from 'react-router';

const SELECTOR = '[data-reveal]:not(.is-in), [data-split]:not(.is-in)';

/**
 * One IntersectionObserver for every [data-reveal] / [data-split] element.
 * A MutationObserver picks up elements added by route changes or lazy UI.
 */
export function RevealManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const html = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0 },
    );
    const scan = (root: ParentNode) => root.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
    scan(document);
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.matches(SELECTOR)) io.observe(n);
          scan(n);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    requestAnimationFrame(() => html.classList.add('app-ready'));
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  // a hash in the URL should land on its target once the page is laid out
  useEffect(() => {
    if (!window.location.hash) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      el?.scrollIntoView({ block: 'start' });
    }, 900);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return null;
}
