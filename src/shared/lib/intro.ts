/* The opening, in seconds. */

/** Home: the gold line until HOME_LINE after the page load, then the emblem
 *  assembles, then the header and copy arrive (all in place at about 3s). */
export const HOME_LINE = 0.6;
export const HOME_EMBLEM = 1.4;
export const HOME_COPY = 1.5;
/** How long to wait for WebGL before opening with the CSS emblem. */
export const HOME_PATIENCE = 3.8;
/** Every other page: the gold line only, counted from the page load. */
export const PAGE_INTRO = 1;

/** Seconds until `end`, but never fewer than `min`. */
export const introLeft = (end: number, min: number) => Math.max(min, end - performance.now() / 1000);
