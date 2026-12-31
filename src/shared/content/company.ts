/**
 * Company facts.
 *
 * IMPORTANT: Only information supplied by SPRAX GLOBAL is published here.
 * Every `null` value is awaiting client confirmation and renders as a
 * "To be confirmed" marker in the interface (see <Pending />).
 * Set SHOW_PENDING_MARKERS to false to hide those markers for a launch build.
 */

export const SHOW_PENDING_MARKERS = false;

export const COMPANY = {
  name: 'SPRAX GLOBAL',
  tagline: 'Built on vision. Driven by value.',
  taglineParts: ['Built on vision.', 'Driven by value.'] as const,
  /** Draft positioning line — for client review. */
  positioning:
    'A technology group with its own digital products, from blockchain and digital assets to communication, commerce and media, alongside consultancy and operational services.',

  // ---- Confirmed by SPRAX GLOBAL ------------------------------------------
  email: 'info@spraxglobal.com' as string | null,
  /** Three lines, as SPRAX GLOBAL supplied it (shown with white-space: pre-line); D‑Block uses a non-breaking hyphen so it never splits. */
  address: 'Office Number 2003, D‑Block,\nHorizon Tower, Ajman Rashidiya 1,\nAjman, United Arab Emirates' as string | null,
  /** Dun & Bradstreet number, as shown on the company's D-U-N-S Registered profile. */
  duns: '571274100',

  // ---- Awaiting confirmation ---------------------------------------------
  phone: null as string | null,
  businessHours: null as string | null,
  founded: null as string | null,
  headquarters: null as string | null,
  registration: null as string | null,
  leadership: null as string | null,
  markets: null as string | null,
  responseTime: null as string | null,
  social: [] as { label: string; href: string }[],
};

/** Public site URL — set VITE_SITE_URL at build time once the domain is confirmed. */
export const SITE_URL: string | null = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') || null;

/** Optional enquiry endpoint (POST JSON). Without it, the form runs in preview mode. */
export const ENQUIRY_ENDPOINT: string | null = (import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined) || null;
