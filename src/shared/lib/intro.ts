/* The opening, in seconds counted from the start of the page load. */

/** Home: the gold line alone, then the emblem assembles until HOME_INTRO. */
export const HOME_LINE = 0.6;
export const HOME_INTRO = 2.3;
/** Every other page: the gold line only. */
export const PAGE_INTRO = 1;

/** Seconds until `end`, but never fewer than `min`. */
export const introLeft = (end: number, min: number) => Math.max(min, end - performance.now() / 1000);
