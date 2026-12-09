"use client";

import { useReducedMotion } from "@/components/kosh/motion/use-reduced-motion";
import { useMotionPaused } from "./motion-preference";

/**
 * True when movement should settle instead of play: the OS asks for
 * reduced motion, or the visitor pressed "Pause motion". Read it in
 * event handlers and effects, not to decide what the first render
 * looks like, so server and client HTML always match.
 */
export function useStill() {
  const reduce = useReducedMotion();
  const paused = useMotionPaused();
  return Boolean(reduce) || paused;
}
