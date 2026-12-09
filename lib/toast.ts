"use client";

import { useSyncExternalStore } from "react";

export type Toast = { id: number; message: string; tone: "success" | "error" };

let current: Toast | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Shows one short message. A new toast replaces the current one. */
export function toast(message: string, tone: Toast["tone"] = "success") {
  current = { id: Date.now(), message, tone };
  emit();
  clearTimeout(timer);
  timer = setTimeout(() => {
    current = null;
    emit();
  }, 2800);
}

export function useToast() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
