"use client";

import { useRef } from "react";
import { ENTRY_KEY, PAPER_1459, sunPlacement } from "@/lib/creative-entry";

/**
 * The door to /creative ("Re:"). It stays a real link, so middle-click,
 * modifier-click, "copy link" and no-JavaScript all behave normally.
 *
 * A plain click plays the hand-off: the orange dot comes loose from the
 * pill and floats up and left, growing and starting to glow, while the
 * page clears to warm paper. The next page opens on that exact frame,
 * with the dot hanging where it stopped, now the 2:59 PM sun.
 */
export function CreativePovLink() {
  const dotRef = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);

  function onClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const dot = dotRef.current;
    if (!dot || busy.current) return;

    event.preventDefault();
    busy.current = true;
    const href = event.currentTarget.href;
    try {
      sessionStorage.setItem(ENTRY_KEY, JSON.stringify({ from: "main", at: Date.now() }));
    } catch {
      // Storage can be blocked: /creative then plays its direct-entry loader.
    }

    const still =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "paused";

    // The veil clears the page down to warm paper, the first frame of Re:.
    const veil = document.createElement("div");
    veil.setAttribute("aria-hidden", "true");
    Object.assign(veil.style, {
      position: "fixed",
      inset: "0",
      zIndex: "90",
      background: PAPER_1459,
      opacity: "0",
      pointerEvents: "none",
    });
    document.body.append(veil);

    if (still) {
      veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "forwards" }).finished.then(() =>
        window.location.assign(href),
      );
      return;
    }

    const from = dot.getBoundingClientRect();
    const to = sunPlacement(window.innerWidth, window.innerHeight);
    const sun = document.createElement("span");
    sun.setAttribute("aria-hidden", "true");
    Object.assign(sun.style, {
      position: "fixed",
      left: `${from.left}px`,
      top: `${from.top}px`,
      width: `${from.width}px`,
      height: `${from.height}px`,
      borderRadius: "999px",
      background: "#ff7922",
      zIndex: "95",
      pointerEvents: "none",
    });
    document.body.append(sun);
    dot.style.visibility = "hidden";

    const dx = to.x - (from.left + from.width / 2);
    const dy = to.y - (from.top + from.height / 2);
    const scale = to.size / from.width;

    // A small tug first, as if the dot has to come unstuck, then it floats.
    sun.animate(
      [
        { transform: "translate(0, 0) scale(1)", boxShadow: "0 0 0 0 rgba(255,121,34,0)", offset: 0 },
        { transform: "translate(0, 3px) scale(0.92)", boxShadow: "0 0 0 0 rgba(255,121,34,0)", offset: 0.12 },
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
          boxShadow: "0 0 22px 6px rgba(255,150,60,0.55)",
          offset: 1,
        },
      ],
      { duration: 760, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
    );
    veil
      .animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, delay: 120, easing: "ease-out", fill: "forwards" })
      .finished.then(() => window.setTimeout(() => window.location.assign(href), 140));
  }

  return (
    <a
      href="/creative"
      onClick={onClick}
      className="group label inline-flex h-8 items-center gap-2 rounded-full border-[1.5px] border-ink px-3 transition-[background-color,translate] duration-200 ease-[var(--ease-snap)] hover:-translate-y-0.5 hover:bg-orange hover:text-on-orange"
    >
      <span
        ref={dotRef}
        aria-hidden="true"
        className="size-2 rounded-full bg-orange ring-[1.5px] ring-ink transition-transform duration-300 ease-[var(--ease-out-quint)] group-hover:scale-125"
      />
      Creative POV
      <span className="sr-only">, the creative version of this portfolio</span>
    </a>
  );
}
