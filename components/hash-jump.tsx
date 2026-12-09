"use client";

import { useEffect } from "react";

/**
 * Sections below the hero use content-visibility: auto, so until they
 * have rendered once their height is an estimate. A jump to #contact
 * would aim at the estimate and land off target. Just before any
 * in-page jump, this renders every section for real; a moment later it
 * hands control back, and each section keeps its remembered real size.
 */
export function HashJump() {
  useEffect(() => {
    const root = document.documentElement;
    let timer: ReturnType<typeof setTimeout>;

    const release = () => {
      clearTimeout(timer);
      timer = setTimeout(() => root.classList.remove("render-all"), 1200);
    };

    function onClick(event: MouseEvent) {
      const anchor = (event.target as Element | null)?.closest?.("a[href*='#']");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.pathname !== location.pathname || !anchor.hash) return;
      root.classList.add("render-all");
      release();
    }

    // Deep links: the boot script added the class before first paint.
    if (root.classList.contains("render-all")) release();

    document.addEventListener("click", onClick, true);
    window.addEventListener("hashchange", release);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("hashchange", release);
    };
  }, []);

  return null;
}
