import { useEffect } from 'react';
import { metaFor, type PageMeta } from '../content/seo';

const setMeta = (name: string, content: string, attr: 'name' | 'property' = 'name') => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.content = content;
};

/** Keep <title> and description in step with the current route. */
export function useDocumentMeta(pathname: string, override?: PageMeta) {
  useEffect(() => {
    const meta = override ?? metaFor(pathname);
    document.title = meta.title;
    setMeta('description', meta.description);
    setMeta('og:title', meta.title, 'property');
    setMeta('og:description', meta.description, 'property');
    const robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (meta.noindex) setMeta('robots', 'noindex');
    else robots?.remove();
  }, [pathname, override]);
}
