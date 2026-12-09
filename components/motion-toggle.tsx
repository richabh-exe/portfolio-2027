"use client";

import { setMotionPaused, useMotionPaused } from "@/lib/motion-preference";

/**
 * Lets anyone stop the marquees and rotators, whatever their OS
 * setting. Moving content that runs longer than five seconds needs a
 * pause control (WCAG 2.2.2).
 */
export function MotionToggle() {
  const paused = useMotionPaused();

  return (
    <button
      type="button"
      onClick={() => setMotionPaused(!paused)}
      className="label inline-flex h-8 items-center gap-2 rounded-full border-[1.5px] border-ink px-3 transition-[background-color,translate] duration-200 ease-[var(--ease-snap)] hover:-translate-y-0.5 hover:bg-sky"
    >
      <span aria-hidden="true" className="inline-flex w-2.5 justify-center">
        {paused ? (
          <svg viewBox="0 0 10 10" className="size-2.5">
            <path d="M2 1v8l7-4z" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 10 10" className="size-2.5">
            <path d="M2 1h2v8H2zM6 1h2v8H6z" fill="currentColor" />
          </svg>
        )}
      </span>
      {paused ? "Play motion" : "Pause motion"}
    </button>
  );
}
