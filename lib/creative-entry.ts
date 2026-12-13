/**
 * The hand-off between the main site and /creative ("Re:").
 *
 * The two live under different root layouts, so the move is a full page
 * load. To make it read as one shot, the main site leaves a short-lived
 * note in sessionStorage and ends its animation on exactly the frame that
 * /creative paints first: the same warm paper, and the orange dot hanging
 * in the same place as the 2:59 PM sun.
 *
 * Only main site -> /creative gets this. A direct visit, a reload or a link
 * from anywhere else finds no note and plays the direct-entry loader.
 */

export const ENTRY_KEY = "re:entry";
export const RETURN_KEY = "re:return";
/** A note older than this is stale (a tab restored later, say). */
export const ENTRY_MAX_AGE_MS = 10_000;

/** The main site's paper, warmed by about 4% toward the afternoon. */
export const PAPER_1459 = "#f4ecde";

/** Where the sun hangs on the first frame of /creative, in CSS pixels. Mirrors `.re-sun` in creative.css. */
export function sunPlacement(width: number, height: number) {
  return {
    x: Math.max(64, width * 0.16),
    y: Math.max(96, height * 0.2),
    size: Math.min(34, Math.max(22, width * 0.022)),
  };
}
