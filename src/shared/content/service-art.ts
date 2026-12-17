/**
 * Service illustrations: src/assets/services/<slug>.webp, cut from the mockups
 * SPRAX GLOBAL supplied (originals in brand/original/services/).
 * A service without a file falls back to its ribbon sculpture.
 */
// keyed by file name (the slug), so the folder path is written only once
const ART: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../../assets/services/*.webp', { eager: true, import: 'default' })).map(([path, url]) => [
    path.slice(path.lastIndexOf('/') + 1, -'.webp'.length),
    url,
  ]),
);

export const serviceArt = (slug: string): string | undefined => ART[slug];
