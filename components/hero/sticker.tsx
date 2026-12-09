"use client";

import { m } from "motion/react";
import { accentVars } from "@/lib/accents";
import type { Sticker as StickerData } from "@/lib/content";
import { cn } from "@/lib/cn";

/**
 * A tilted, hand-placed label. It pops in with CSS (so it shows
 * without JavaScript) and lifts on hover or focus with a spring.
 */
export function Sticker({ sticker, delay = 0 }: { sticker: StickerData; delay?: number }) {
  const { text, accent, href, position, rotate, desktopOnly } = sticker;

  const lift = {
    y: -5,
    rotate: rotate * 0.35,
    scale: 1.06,
    boxShadow: "5px 7px 0 0 #111111",
  };
  const shared = {
    style: { rotate, boxShadow: "3px 3px 0 0 #111111" },
    whileHover: lift,
    whileFocus: lift,
    whileTap: { scale: 0.96 },
    transition: { type: "spring", stiffness: 520, damping: 18 },
    className: "sticker bg-accent text-on-accent",
  } as const;

  return (
    <div
      className={cn("absolute z-10 animate-sticker-in", desktopOnly && "hidden lg:block")}
      style={
        { ...position, ...accentVars(accent), "--sticker-delay": `${delay}ms` } as React.CSSProperties
      }
    >
      {href ? (
        <m.a href={href} target="_blank" rel="noopener noreferrer" {...shared}>
          {text}
          <span aria-hidden="true">↗</span>
          <span className="sr-only">(opens in a new tab)</span>
        </m.a>
      ) : (
        <m.span {...shared}>{text}</m.span>
      )}
    </div>
  );
}
