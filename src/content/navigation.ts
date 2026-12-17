export const NAV = [
  { label: 'Products', to: '/products', mega: 'products' },
  { label: 'Services', to: '/services', mega: 'services' },
  { label: 'Approach', to: '/approach' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
] as const;

/** the NAV entries that open a list of their pages (desktop mega menu, mobile expandable list) */
export type MegaNav = Extract<(typeof NAV)[number], { mega: string }>;
export type MegaKey = MegaNav['mega'];
