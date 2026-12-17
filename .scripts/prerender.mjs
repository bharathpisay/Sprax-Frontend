/**
 * Static prerender: renders every route with the SSR bundle and writes real
 * HTML (content + per-page <head>) into dist/, so pages are indexable and
 * paint before JavaScript runs. The client then hydrates.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
const { render, ROUTES } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);

const HEAD = /<!--head:start-->[\s\S]*?<!--head:end-->/;
if (!HEAD.test(template) || !template.includes('<div id="root"><!--app-html-->')) {
  throw new Error('index.html is missing the prerender markers');
}

const page = (url) => {
  const { html, head } = render(url);
  return template
    .replace(HEAD, head)
    .replace('<div id="root"><!--app-html-->', `<div id="root" data-route="${url}">${html}`);
};

let count = 0;
for (const url of ROUTES) {
  const file = url === '/' ? path.join(dist, 'index.html') : path.join(dist, url.slice(1), 'index.html');
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, page(url));
  count++;
}
// custom 404 for static hosts
await fs.writeFile(path.join(dist, '404.html'), page('/404'));

// sitemap only once the public domain is known (VITE_SITE_URL)
const site = process.env.VITE_SITE_URL?.replace(/\/$/, '');
if (site) {
  const urls = ROUTES.map((u) => `  <url><loc>${site}${u === '/' ? '/' : u}</loc></url>`).join('\n');
  await fs.writeFile(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  // point crawlers at it
  const robots = path.join(dist, 'robots.txt');
  const current = await fs.readFile(robots, 'utf8').catch(() => 'User-agent: *\nAllow: /\n');
  if (!/^Sitemap:/m.test(current)) await fs.writeFile(robots, `${current.trimEnd()}\n\nSitemap: ${site}/sitemap.xml\n`);
}

// Windows can briefly lock a just-written file (antivirus, indexer): retry instead of failing the build
await fs.rm(path.join(root, 'dist-ssr'), { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
console.log(`prerendered ${count} routes + 404.html${site ? ' + sitemap.xml' : ''}`);
