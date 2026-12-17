/**
 * Product illustrations: src/assets/products/<slug>.webp, AI-generated to match the
 * service art in the SPRAX logo gold (1024px originals in a Lovable project, Files > sprax-art).
 * A product without a file shows its slide without a picture.
 */
// keyed by file name (the slug), so the folder path is written only once
const ART: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../../assets/products/*.webp', { eager: true, import: 'default' })).map(([path, url]) => [
    path.slice(path.lastIndexOf('/') + 1, -'.webp'.length),
    url,
  ]),
);

export const productArt = (slug: string): string | undefined => ART[slug];
