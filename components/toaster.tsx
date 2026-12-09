"use client";

import { AnimatePresence, m } from "motion/react";
import { useToast } from "@/lib/toast";
import { cn } from "@/lib/cn";

/**
 * Two layers: a persistent, visually hidden live region that screen
 * readers announce, and the visible pill, which is aria-hidden so the
 * message is not read twice.
 */
export function Toaster() {
  const current = useToast();

  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">
        {current?.message}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4 md:bottom-8"
      >
        <AnimatePresence>
          {current && (
            <m.div
              key={current.id}
              initial={{ opacity: 0, y: 18, scale: 0.94, rotate: -2 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: -1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96, transition: { duration: 0.15, ease: [0.22, 1, 0.36, 1] } }}
              transition={{ type: "spring", stiffness: 520, damping: 30 }}
              className="label flex items-center gap-2.5 rounded-full border-[1.5px] border-ink bg-ink px-4 py-3 text-paper shadow-[3px_3px_0_0_var(--color-lime)]"
            >
              <span
                className={cn(
                  "grid size-4 place-items-center rounded-full text-[0.625rem] leading-none text-ink",
                  current.tone === "success" ? "bg-lime" : "bg-orange",
                )}
              >
                {current.tone === "success" ? "✓" : "!"}
              </span>
              {current.message}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
