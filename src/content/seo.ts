/**
 * Per-route document metadata. Used by the prerenderer (static <head>) and by
 * the client on every navigation, so both always agree.
 */
import { SERVICE_BY_SLUG, SERVICES, servicePath } from './services';
import { COMPANY, SITE_URL } from './company';
import { PRODUCT_BY_SLUG, PRODUCTS, productPath } from './products';

export interface PageMeta {
  title: string;
  description: string;
  noindex?: boolean;
}

const BRAND = COMPANY.name;

const STATIC: Record<string, PageMeta> = {
  '/': {
    title: `${BRAND} — Built on vision. Driven by value.`,
    description:
      'SPRAX GLOBAL: nine services across operations, strategy and technology, and eleven products of its own, from blockchain and digital assets to chat, commerce and media.',
  },
  '/about': {
    title: `About — ${BRAND}`,
    description:
      'Who SPRAX GLOBAL is: a technology group with its own products and a multidisciplinary services practice, built on vision and driven by value.',
  },
  '/services': {
    title: `Services — ${BRAND}`,
    description:
      'Nine services across Operations & Care, Strategy & Studies and Technology — from care centres and call centres to IT, software, marketing and administrative consultancy.',
  },
  '/products': {
    title: `Products — ${BRAND}`,
    description:
      'SPRAX GLOBAL products: a blockchain, crypto wallet, crypto exchange, DEX and real-world assets, plus chat, online meetings, social media, e-commerce, a digital magazine and a gaming platform.',
  },
  '/approach': {
    title: `Business approach — ${BRAND}`,
    description:
      'How SPRAX GLOBAL works: the principles behind every engagement, a five-stage method from listening to sustaining, and three ways to engage.',
  },
  '/contact': {
    title: `Business enquiries — ${BRAND}`,
    description: 'Start a conversation with SPRAX GLOBAL. Tell us about your organisation and the service you are exploring.',
  },
  '/privacy': {
    title: `Privacy notice — ${BRAND}`,
    description: 'How SPRAX GLOBAL handles information submitted through this website.',
  },
};

export const NOT_FOUND_META: PageMeta = {
  title: `Page not found — ${BRAND}`,
  description: 'This page could not be found. Explore SPRAX GLOBAL services, approach and company information instead.',
  noindex: true,
};

const normalise = (pathname: string) => pathname.replace(/\/+$/, '') || '/';

export function metaFor(pathname: string): PageMeta {
  const p = normalise(pathname);
  if (STATIC[p]) return STATIC[p];
  const m = p.match(/^\/services\/([^/]+)$/);
  if (m && SERVICE_BY_SLUG[m[1]]) {
    const s = SERVICE_BY_SLUG[m[1]];
    return { title: `${s.name} — ${BRAND}`, description: s.short };
  }
  const pm = p.match(/^\/products\/([^/]+)$/);
  if (pm && PRODUCT_BY_SLUG[pm[1]]) {
    const prod = PRODUCT_BY_SLUG[pm[1]];
    return { title: `${prod.name} — ${BRAND}`, description: prod.short };
  }
  return NOT_FOUND_META;
}

/** Every prerendered route. */
export const ROUTES: string[] = [...Object.keys(STATIC), ...SERVICES.map(servicePath), ...PRODUCTS.map(productPath)];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Static <head> markup for a route (inserted by .scripts/prerender.mjs). */
export function headFor(pathname: string): string {
  const meta = metaFor(pathname);
  const p = normalise(pathname);
  const url = SITE_URL ? `${SITE_URL}${p === '/' ? '/' : p}` : null;
  const image = SITE_URL ? `${SITE_URL}/og-image.jpg` : '/og-image.jpg';
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    meta.noindex ? `<meta name="robots" content="noindex" />` : '',
    url && !meta.noindex ? `<link rel="canonical" href="${esc(url)}" />` : '',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(BRAND)}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    url ? `<meta property="og:url" content="${esc(url)}" />` : '',
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  if (p === '/') {
    // Only facts the company has supplied: its name, its slogan and its email.
    const ld: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: BRAND,
      slogan: COMPANY.tagline,
    };
    if (COMPANY.email) ld.email = COMPANY.email;
    if (SITE_URL) {
      ld.url = SITE_URL;
      ld.logo = `${SITE_URL}/icon-512.png`;
    }
    tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.filter(Boolean).join('\n    ');
}
