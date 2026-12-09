"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useInView, useReducedMotion } from "motion/react";
import { accentVars } from "@/lib/accents";
import type { Role } from "@/lib/content";
import { useMotionPaused } from "@/lib/motion-preference";

const INTERVAL = 2400;

/**
 * Role words that roll through a slot. Screen readers get the whole
 * list once as static text; the moving part is aria-hidden. Every
 * role sits invisibly in the same grid cell, so the slot is always as
 * wide as the longest one and nothing around it shifts.
 */
export function RoleRotator({ label, roles }: { label: string; roles: Role[] }) {
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const paused = useMotionPaused();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce || !inView) return;
    const id = setInterval(() => {
      if (!document.hidden) setIndex((current) => (current + 1) % roles.length);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [paused, reduce, inView, roles.length]);

  const role = roles[index];

  return (
    <div ref={ref} className="flex flex-col items-start gap-3">
      <p className="label text-ink-muted">
        <span aria-hidden="true">{label}</span>
        <span className="sr-only">
          {label}: {roles.map((r) => r.label).join(", ")}.
        </span>
      </p>

      {/* Padding leaves room for the sticker shadow inside the clip. */}
      <div aria-hidden="true" className="-m-1 grid overflow-hidden p-1 pr-2 pb-2">
        {roles.map((r) => (
          <span key={r.label} className="invisible col-start-1 row-start-1">
            <RolePill>{r.label}</RolePill>
          </span>
        ))}
        {/* `animate` is the same in both modes, so server and client HTML
            match (with initial={false} the first render uses it). Under
            reduced motion the words swap with a fade, one after the other. */}
        <AnimatePresence initial={false} mode={reduce ? "wait" : "sync"}>
          <m.span
            key={role.label}
            className="col-start-1 row-start-1"
            style={accentVars(role.accent)}
            initial={reduce ? { opacity: 0 } : { y: "115%", rotate: 4, opacity: 0 }}
            animate={{ y: "0%", rotate: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: "-115%", rotate: -4, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 26,
              opacity: { duration: reduce ? 0.2 : 0.12 },
            }}
          >
            <RolePill>{role.label}</RolePill>
          </m.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

function RolePill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-full border-[1.5px] border-ink bg-accent px-[0.6em] py-[0.18em] text-[clamp(1.375rem,2.6vw,2.25rem)] font-semibold leading-tight tracking-[-0.035em] whitespace-nowrap text-on-accent shadow-sticker">
      {children}
    </span>
  );
}
