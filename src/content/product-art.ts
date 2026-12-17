/**
 * Product illustrations: src/assets/products/<slug>.webp, AI-generated to match the
 * service art in the SPRAX logo gold (1024px originals in a Lovable project, Files > sprax-art).
 * A product without a file shows its slide without a picture.
 */
const ART = import.meta.glob<string>('../assets/products/*.webp', { eager: true, import: 'default' });

export const productArt = (slug: string): string | undefined => ART[`../assets/products/${slug}.webp`];
