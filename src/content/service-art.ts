/**
 * Service illustrations: src/assets/services/<slug>.webp, cut from the mockups
 * SPRAX GLOBAL supplied (originals in brand/original/services/).
 * A service without a file falls back to its ribbon sculpture.
 */
const ART = import.meta.glob<string>('../assets/services/*.webp', { eager: true, import: 'default' });

export const serviceArt = (slug: string): string | undefined => ART[`../assets/services/${slug}.webp`];
