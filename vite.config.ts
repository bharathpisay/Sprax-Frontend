import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig, type Plugin, type ResolvedConfig } from 'vite';
import react from '@vitejs/plugin-react';

/** `vite preview` as a static host would serve the prerendered build:
 *  /about → about/index.html, and unknown pages → 404.html with a 404 status. */
function staticHostPreview(): Plugin {
  return {
    name: 'sprax:static-host-preview',
    configurePreviewServer(server) {
      const dist = path.resolve(server.config.root, server.config.build.outDir);
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const url = new URL(req.url ?? '/', 'http://x');
        const clean = decodeURIComponent(url.pathname).replace(/\/+$/, '');
        if (path.extname(clean)) return next(); // assets and files
        const file = path.join(dist, clean, 'index.html');
        if (!file.startsWith(dist)) return next();
        if (fs.existsSync(file)) {
          req.url = `${clean}/index.html${url.search}`;
          return next();
        }
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(fs.readFileSync(path.join(dist, '404.html')));
      });
    },
  };
}

/** Static prerender, run by the SSR build (`npm run build:ssr`, after build:client):
 *  renders every route and writes real HTML (content + per-page <head>) into dist/,
 *  so pages are indexable and paint before JavaScript runs. The client then hydrates. */
function prerender(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'sprax:prerender',
    apply: (_, { command, isSsrBuild }) => command === 'build' && !!isSsrBuild,
    configResolved(resolved) {
      config = resolved;
    },
    async writeBundle() {
      const dist = path.join(config.root, 'dist');
      const ssr = path.resolve(config.root, config.build.outDir);
      const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
      const { render, ROUTES } = (await import(pathToFileURL(path.join(ssr, 'entry-server.js')).href)) as typeof import('./src/app/entry-server');

      const HEAD = /<!--head:start-->[\s\S]*?<!--head:end-->/;
      const ROOT = '<div id="root"><!--app-html-->';
      if (!HEAD.test(template) || !template.includes(ROOT)) throw new Error('index.html is missing the prerender markers');

      const write = (file: string, url: string) => {
        const { html, head } = render(url);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, template.replace(HEAD, () => head).replace(ROOT, () => `<div id="root" data-route="${url}">${html}`));
      };
      for (const url of ROUTES) write(path.join(dist, url, 'index.html'), url);
      // custom 404 for static hosts
      write(path.join(dist, '404.html'), '/404');

      // sitemap only once the public domain is known (VITE_SITE_URL)
      const site = config.env.VITE_SITE_URL?.replace(/\/$/, '');
      if (site) {
        const urls = ROUTES.map((u) => `  <url><loc>${site}${u}</loc></url>`).join('\n');
        fs.writeFileSync(
          path.join(dist, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        );
        // point crawlers at it
        const robots = path.join(dist, 'robots.txt');
        const current = fs.existsSync(robots) ? fs.readFileSync(robots, 'utf8') : 'User-agent: *\nAllow: /\n';
        if (!/^Sitemap:/m.test(current)) fs.writeFileSync(robots, `${current.trimEnd()}\n\nSitemap: ${site}/sitemap.xml\n`);
      }

      // Windows can briefly lock a just-written file (antivirus, indexer): retry instead of failing the build
      fs.rmSync(ssr, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
      config.logger.info(`prerendered ${ROUTES.length} routes + 404.html${site ? ' + sitemap.xml' : ''}`);
    },
  };
}

export default defineConfig({
  plugins: [react(), staticHostPreview(), prerender()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 900,
  },
  ssr: {
    // bundle browser-oriented ESM libs into the prerender bundle
    noExternal: ['gsap', 'lenis'],
  },
  server: { port: 5173, strictPort: false },
  preview: { port: 4173 },
});
