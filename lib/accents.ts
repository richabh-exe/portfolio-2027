import type { CSSProperties } from "react";

/**
 * Accent names map onto the colour tokens in app/(site)/globals.css.
 * Each one has a fill, a text-safe "ink" variant for paper, and an
 * "on" colour for text placed on the fill. All pairs pass WCAG AA.
 */
export const accentNames = [
  "red",
  "orange",
  "lilac",
  "blue",
  "green",
  "pink",
  "lime",
  "violet",
  "sky",
] as const;

export type Accent = (typeof accentNames)[number];

/** Pastels have no text-safe variant of their own, so they borrow one. */
const inkFor: Record<Accent, string> = {
  red: "red-ink",
  orange: "orange-ink",
  lilac: "lilac-ink",
  blue: "blue-ink",
  green: "green-ink",
  pink: "pink-ink",
  lime: "ink",
  violet: "lilac-ink",
  sky: "blue-ink",
};

/**
 * Sets the live accent on an element. Anything inside that uses
 * bg-accent, text-accent-ink or text-on-accent picks it up.
 *
 *   <article style={accentVars("orange")}>…</article>
 */
export function accentVars(accent: Accent): CSSProperties {
  return {
    "--color-accent": `var(--color-${accent})`,
    "--color-accent-ink": `var(--color-${inkFor[accent]})`,
    "--color-on-accent": `var(--color-on-${accent})`,
  } as CSSProperties;
}
