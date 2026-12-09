"use client";

import { useRef } from "react";
import { useStill } from "@/lib/use-still";

const COLS = 7;
const ROWS = 5;

/**
 * Tap a dot and a wave spreads out: every dot waits a little longer the
 * further it is from where you tapped. The stage is one button (Enter
 * or Space ripples from the centre), so the dots never become 35 tab
 * stops. With reduced or paused motion the wave is a colour change.
 */
export function RippleExperiment({ alternate }: { alternate: boolean }) {
  const dotsRef = useRef<HTMLSpanElement[]>([]);
  const still = useStill();

  function ripple(originCol: number, originRow: number) {
    // WAAPI keyframes don't resolve var(), so read the tokens once.
    const root = getComputedStyle(document.documentElement);
    const ink = root.getPropertyValue("--color-ink").trim();
    const hit = root.getPropertyValue("--color-blue-ink").trim();
    dotsRef.current.forEach((dot, index) => {
      if (!dot) return;
      const col = index % COLS;
      const row = Math.floor(index / COLS);
      const delay = Math.hypot(col - originCol, row - originRow) * (alternate ? 28 : 75);
      dot.getAnimations().forEach((animation) => animation.cancel());
      if (still) {
        dot.animate(
          { backgroundColor: [ink, hit, ink] },
          { duration: 600, delay, easing: "ease-out" },
        );
      } else {
        dot.animate(
          { scale: [1, 1.9, 0.85, 1], backgroundColor: [ink, hit, hit, ink] },
          { duration: 620, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      }
    });
  }

  function onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const col = Math.round(((event.clientX - box.left) / box.width) * COLS - 0.5);
    const row = Math.round(((event.clientY - box.top) / box.height) * ROWS - 0.5);
    ripple(Math.min(COLS - 1, Math.max(0, col)), Math.min(ROWS - 1, Math.max(0, row)));
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    ripple((COLS - 1) / 2, (ROWS - 1) / 2);
  }

  return (
    <button
      type="button"
      aria-label="Ripple experiment. Press Enter to send a wave from the centre."
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      className="lab-stage grid h-full w-full touch-manipulation place-items-center rounded-[inherit]"
    >
      <span
        aria-hidden="true"
        className="grid gap-[clamp(0.9rem,2.4vw,1.4rem)]"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: COLS * ROWS }, (_, index) => (
          <span
            key={index}
            ref={(element) => {
              if (element) dotsRef.current[index] = element;
            }}
            className="block size-3 rounded-full bg-ink md:size-3.5"
          />
        ))}
      </span>
    </button>
  );
}
