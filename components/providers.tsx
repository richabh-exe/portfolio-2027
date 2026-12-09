"use client";

import { LazyMotion, MotionConfig } from "motion/react";

const loadFeatures = () => import("@/lib/motion-features").then((mod) => mod.default);

/**
 * LazyMotion keeps Motion's feature code out of the first load; use
 * `m.div` (not `motion.div`) everywhere, `strict` enforces it.
 * reducedMotion="user" makes every Motion animation honour the OS
 * setting: transforms are skipped, opacity and colour still animate.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
