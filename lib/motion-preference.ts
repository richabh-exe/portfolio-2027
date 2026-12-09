"use client";

import { useSyncExternalStore } from "react";
import { MOTION_STORAGE_KEY as STORAGE_KEY } from "./boot-script";

/**
 * A site-wide "pause motion" switch, separate from the OS-level
 * prefers-reduced-motion setting. It lives on <html data-motion>,
 * so CSS (marquees) and React (rotators) read the same value.
 * The boot script in app/layout.tsx restores it before first paint.
 */

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return document.documentElement.dataset.motion === "paused";
}

function getServerSnapshot() {
  return false;
}

export function setMotionPaused(paused: boolean) {
  document.documentElement.dataset.motion = paused ? "paused" : "on";
  try {
    localStorage.setItem(STORAGE_KEY, paused ? "paused" : "on");
  } catch {
    // Storage can be blocked; the switch still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

export function useMotionPaused() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
