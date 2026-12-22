"use client";

import { useRef, type ReactNode } from "react";
import { ENTRY_KEY, ROOM, starPlacement } from "@/lib/creative-entry";

/** Whichever star is on screen now: out on a heading, or at home in the hero. */
function findStar() {
  const seen = document.querySelector<HTMLElement>(".wanderer[data-out] .spark-body");
  const star = seen ?? document.querySelector<HTMLElement>("[data-intro-star] .spark-body");
  const box = star?.getBoundingClientRect();
  return star && box && box.bottom > 0 && box.top < innerHeight ? { star, box, size: star.offsetWidth } : null;
}

/**
 * A link to /creative. The star jumps for it and the room opens behind it.
 * Modifier clicks stay native, and browser Back puts everything back.
 */
export function CreativeLink({ className, children }: { className?: string; children: ReactNode }) {
  const busy = useRef(false);

  function onClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const href = event.currentTarget.href;
    try {
      sessionStorage.setItem(ENTRY_KEY, JSON.stringify({ from: "main", at: Date.now() }));
    } catch {
      // Storage can be blocked: /creative then opens as it would for anyone.
    }
    const still =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "paused";

    const room = document.createElement("div");
    room.setAttribute("aria-hidden", "true");
    Object.assign(room.style, { position: "fixed", inset: "0", zIndex: "90", background: ROOM, pointerEvents: "none" });
    document.body.append(room);
    const from = still ? null : findStar();
    let flyer: HTMLElement | undefined;
    window.addEventListener(
      "pageshow",
      () => {
        busy.current = false;
        room.remove();
        flyer?.remove();
        if (from) from.star.style.visibility = "";
      },
      { once: true },
    );
    let left = false;
    const leave = () => {
      if (!left) window.location.assign(href);
      left = true;
    };
    // A throttled tab can freeze animations. The link still has to work.
    window.setTimeout(leave, 1600);

    if (still) {
      room.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }).finished.then(leave, leave);
      return;
    }

    const to = starPlacement(innerWidth, innerHeight);
    const source = from?.star ?? document.querySelector("[data-intro-star] .spark-body");
    if (source) {
      flyer = source.cloneNode(true) as HTMLElement;
      flyer.getAnimations().forEach((animation) => animation.cancel());
      flyer.setAttribute("aria-hidden", "true");
      Object.assign(flyer.style, {
        position: "fixed",
        zIndex: "95",
        left: `${to.x - to.size / 2}px`,
        top: `${to.y - to.size / 2}px`,
        width: `${to.size}px`,
        transform: "rotate(12deg)",
        visibility: "visible",
      });
      document.body.append(flyer);
      if (from) from.star.style.visibility = "hidden";
      const dx = from ? from.box.x + from.box.width / 2 - to.x : 0,
        dy = from ? from.box.y + from.box.height / 2 - to.y : 0,
        k = from ? from.size / to.size : 1;
      const top = Math.min(0, dy) - Math.min(innerHeight * 0.16, 140);
      // Out of view it drops in from above, and the room opens where it lands.
      const drop = [
        { transform: `translate(0,${-to.y - to.size}px) rotate(-70deg) scale(.8)`, easing: "cubic-bezier(.5,0,.9,.7)" },
        { transform: "translate(0,16px) rotate(8deg) scale(1.12,.86)", offset: 0.42, easing: "ease-out" },
        { transform: "translate(0,-22px) rotate(15deg) scale(.97,1.04)", offset: 0.66, easing: "ease-in" },
        { transform: "translate(0,5px) rotate(12deg) scale(1.03,.97)", offset: 0.86, easing: "ease-out" },
        { transform: "translate(0,0) rotate(12deg) scale(1)" },
      ];
      const leap = [
        { transform: `translate(${dx}px,${dy}px) rotate(12deg) scale(${k})`, easing: "ease-out" },
        { transform: `translate(${dx}px,${dy + 10}px) rotate(4deg) scale(${k * 1.14},${k * 0.8})`, offset: 0.17, easing: "cubic-bezier(.2,.6,.4,1)" },
        { transform: `translate(${dx * 0.4}px,${top}px) rotate(238deg) scale(${(k + 1) / 2})`, offset: 0.6, easing: "cubic-bezier(.5,0,.7,.6)" },
        { transform: "translate(0,14px) rotate(372deg) scale(1.07,.93)", offset: 0.88, easing: "ease-out" },
        { transform: "translate(0,0) rotate(372deg) scale(1)" },
      ];
      flyer.animate(from ? leap : drop, { duration: 1000 });
    }
    const at = `at ${to.x}px ${to.y}px`;
    room
      .animate([{ clipPath: `circle(0px ${at})` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px ${at})` }], {
        duration: 620,
        delay: 400,
        easing: "cubic-bezier(.6,0,.3,1)",
        fill: "backwards",
      })
      .finished.then(leave, leave);
  }

  return (
    <a href="/creative" onClick={onClick} className={className}>
      {children}
    </a>
  );
}
