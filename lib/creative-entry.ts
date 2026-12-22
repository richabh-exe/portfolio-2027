/**
 * The hand-off between the main site and /creative (After Hours).
 *
 * The two live under different root layouts, so the move is a full page
 * load. To make it read as one shot, the main site leaves a short-lived
 * note in sessionStorage and ends its animation on exactly the frame that
 * /creative paints first: the same orange room, with the hero star hanging
 * in the same place. The star then dives into the computer, and its smile
 * becomes the computer's.
 *
 * Only main site -> /creative gets this. A direct visit, a reload or a link
 * from anywhere else finds no note and opens normally.
 */

export const ENTRY_KEY = "re:entry";
export const RETURN_KEY = "re:return";
/** A note older than this is stale (a tab restored later, say). */
export const ENTRY_MAX_AGE_MS = 10_000;

/** The room at night. Mirrors `.studio` in after-hours.css. */
export const ROOM = "radial-gradient(ellipse at 47% 42%, #ff832f 0%, #fe5719 44%, #df390d 75%, #a42006 109%)";

/** Where the star hangs on the first frame of /creative, in CSS pixels. Mirrors `.guest` in after-hours.css. */
export function starPlacement(width: number, height: number) {
  return {
    x: width * 0.496,
    y: height * 0.462,
    size: Math.max(130, Math.min(320, width * 0.2, height * 0.34)),
  };
}

/**
 * Runs in <head> on /creative, before the first paint. It takes the note and
 * marks <html data-entry="star"> so the opening frame is the star, not the
 * finished page. The component clears the mark; CSS clears it if that fails.
 */
export const entryScript = `(function(){try{
var note=sessionStorage.getItem("${ENTRY_KEY}");sessionStorage.removeItem("${ENTRY_KEY}");
if(!note)return;note=JSON.parse(note);
if(note.from!=="main"||Date.now()-note.at>${ENTRY_MAX_AGE_MS})return;
if(localStorage.getItem("motion")==="paused"||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
document.documentElement.dataset.entry="star";
}catch(_){}})();`;
