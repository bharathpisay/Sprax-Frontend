# SPRAX GLOBAL website

The corporate website for SPRAX GLOBAL, *Built on vision. Driven by value.*

It is a React single-page app that is prerendered to static HTML at build time. Every page ships as real HTML that search engines can read, and the browser then takes over for transitions and motion. The output is a folder of static files that any static host can serve.

> **Status: draft.** Company facts that SPRAX GLOBAL has not yet confirmed are shown on the site as "To be confirmed" markers. See [CLIENT_REVIEW.md](CLIENT_REVIEW.md) for everything that needs input before launch.

## Requirements

- Node.js 20.19 or newer
- npm

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Development server at http://localhost:5173 |
| `npm run build` | Type-check, build the client and the prerender bundle, and write static HTML for every route into `dist/` |
| `npm run preview` | Serve `dist/` at http://localhost:4173, behaving like a static host (`/about` → `about/index.html`, unknown pages → `404.html` with a 404 status) |
| `npm run typecheck` | TypeScript only |

## Configuration

Set these environment variables at **build** time, for example in a `.env.production` file or in the host's build settings.

| Variable | Purpose | When unset |
| --- | --- | --- |
| `VITE_SITE_URL` | Public origin, e.g. `https://www.example.com` (no trailing slash). Enables canonical links, absolute Open Graph URLs, the logo URL in structured data, and `sitemap.xml` (also referenced from `robots.txt`). | No canonical links and no sitemap. |
| `VITE_ENQUIRY_ENDPOINT` | URL that receives the enquiry form as a JSON `POST`. | The form runs in **preview mode**: it validates, then tells the visitor plainly that nothing was sent. |

### Enquiry endpoint contract

`POST` with `Content-Type: application/json`:

```json
{
  "name": "…",
  "organisation": "…",
  "role": "…",
  "email": "…",
  "phone": "…",
  "services": ["Call Centers Services", "Not sure yet"],
  "products": ["Crypto Wallet"],
  "message": "…",
  "consent": true,
  "page": "https://…/contact"
}
```

Any 2xx response counts as success. Any other status, or a network error, shows a retry message and keeps what the visitor typed. The form also includes a hidden honeypot field (`website`): submissions that fill it in are silently dropped on the client. The endpoint should still apply its own spam protection and rate limiting.

## Editing content

All copy and facts live in `src/shared/content/`. No text is hard-coded in the components.

| File | Contents |
| --- | --- |
| `company.ts` | Company facts (email, phone, address, hours, registration, …), the `SHOW_PENDING_MARKERS` switch, and the environment-driven URLs |
| `services.ts` | The nine services: names, slugs, summaries, capabilities, process, outcomes, audience, the pillar each belongs to, and its ribbon form |
| `products.ts` | SPRAX GLOBAL's own 11 products in three groups: names, slugs, draft descriptions, features, audience, ribbon form, and facts awaiting confirmation (status, link, platforms, availability, operator, licence) |
| `approach.ts` | Principles, method stages, engagement models, commitments, values |
| `seo.ts` | Page titles and descriptions, and the list of prerendered routes |
| `navigation.ts` | Primary navigation |
| `facts.tsx` | Helpers that render company facts and leave out unconfirmed ones when markers are off |

**Company facts:** every value that is `null` in `company.ts` renders as a "To be confirmed" marker. To launch:

1. Fill in the confirmed values.
2. Set `SHOW_PENDING_MARKERS = false`.

With the markers off, any fact that is still `null` is left out entirely, row and label included, so the site never publishes an empty label. The same applies to the product facts in `products.ts`.

**Service names** are exactly as SPRAX GLOBAL supplied them. Changing a `slug` changes that page's URL.

## Project structure

```
src/
  app/
    main.tsx            client entry: hydrates prerendered HTML or renders fresh
    entry-server.tsx    prerender entry (renderToString per route)
    App.tsx             shell: skip link, backdrop, header, routes, footer, cursor
  features/             one folder per page: the page and the parts only it uses
    home/               Home, products spotlight, services row, method orbit
      hero/             home stage, manifesto, intro; webgl/ is the three.js emblem
    about/  approach/  contact/  privacy/  not-found/
    products/           Products, ProductDetail
    services/           Services, ServiceDetail
  shared/               used by more than one page
    layout/             header with mega menu, mobile menu, footer, page transitions
    page/               page hero, hero art reel, page/catalog/detail styles
    sections/           closing call to action, commitments
    ui/                 buttons, links, split text, card carousel, pending marker
    emblem/             CSS emblem (pre-WebGL poster and fallback)
    ribbon/             Canvas 2D metallic ribbon sculptures
    system/             backdrop, custom cursor, scroll-reveal manager
    content/            all copy, facts and SEO (see "Editing content")
    lib/                device profile, smooth scroll (Lenis), GSAP setup, springs, pointer
    styles/             tokens, base, type, shared UI
  assets/               brand, products, services and closing artwork (.webp)
vite.config.ts          also prerenders: dist/<route>/index.html, dist/404.html and the optional sitemap
brand/original/         the logo files as supplied: never edited (local only, not in git)
public/                 favicons, app icons, Open Graph image, robots.txt, web manifest
```

## Deployment

1. Run `npm run build` with the environment variables set.
2. Upload the contents of `dist/` to any static host.

The host must:

- Serve `/about` and `/about/` from `about/index.html`. Netlify, Vercel, Cloudflare Pages, GitHub Pages, S3 + CloudFront with an index-document rule, and nginx with `try_files $uri $uri/index.html` all do this.
- Serve `404.html` with a 404 status for unknown paths.
- **Not** use a single-page-app fallback that rewrites every path to `/index.html`. The site would still work, because the client detects mismatched markup and re-renders, but crawlers would see home-page content at every URL.
- Cache `assets/*` long-term. Those filenames are content-hashed.

## Brand assets

The original files supplied by SPRAX GLOBAL are kept unchanged in `brand/original/`. That folder is not in the repository (see .gitignore): keep a copy of it outside git.

The web versions in `src/assets/brand/` are the same artwork with only these changes:

- the white background removed;
- a white halo along the emblem's edges cleaned up, where the old background had bled into the anti-aliased pixels;
- export as WebP at 1× and 2×.

The emblem is also separated into its navy, gold and silver pieces, used for the assembly animations. Each piece keeps the original pixels. Geometry, proportions and colours are untouched.

The navy wordmark is designed for light backgrounds. On dark surfaces the logo is always shown on a pearl "nameplate" and is never recoloured. The navigation uses a compact lockup without the tagline; the full logo appears in the footer and the mobile menu.

## Motion, accessibility and performance

**Opening sequence**
- Plays once per browser session, and only when landing directly on the home page.
- Skippable with the on-screen button, Escape, scrolling or the arrow keys.
- Never plays when the visitor prefers reduced motion.

**3D emblem**
- WebGL2 and three.js, loaded as a separate chunk only on the home page.
- Rendering quality adapts to the device: pixel ratio is capped at 2, 1.6 or 1.25 by device class, and the effects are lighter on lower tiers.
- Rendering pauses when the emblem is off-screen or the tab is hidden.
- Without WebGL, a CSS emblem built from the original artwork takes its place, with tilt and lighting.

**Reduced motion**
- No intro, smooth scrolling, pinning or custom cursor.
- Content is shown without reveal animations.

**Keyboard and screen readers**
- Skip link and visible focus styles throughout.
- The mega menu works from the keyboard: Enter or ArrowDown opens it, Tab moves through it and out to the next item, and Escape closes it and returns focus.
- The mobile menu is a modal dialog (`aria-modal`) that keeps keyboard focus inside it. Escape closes it.
- Tabs follow the ARIA pattern with arrow, Home and End keys.
- The form uses an error summary, per-field messages and `aria-invalid`.
- Split headings keep a single readable text copy for screen readers.

**Custom cursor**
- Only on precise pointers such as a mouse or trackpad.
- The system cursor stays visible and works as normal; touch devices use standard behaviour.

**Robustness**
- If scripts fail, every reveal animation has a failsafe, so content never stays hidden.
