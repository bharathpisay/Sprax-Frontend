import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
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

export default defineConfig({
  plugins: [react(), staticHostPreview()],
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
