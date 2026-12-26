"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { accentVars, type Accent } from "@/lib/accents";
import type { NavItem } from "@/lib/content";
import { AvailableLine } from "@/components/available-line";
import { MotionToggle } from "@/components/motion-toggle";

const itemAccents: Accent[] = ["lime", "violet", "sky", "orange", "pink"];
const spring = { type: "spring", stiffness: 520, damping: 34 } as const;
/* Dropdown timing from the motion rules (docs/design-rules.md):
   open 250ms from 0.97, close 150ms to 0.99, both easing out. */
const easeOut = [0.22, 1, 0.36, 1] as const;

/**
 * A disclosure menu: a real button with aria-expanded, a panel of
 * links, Esc and outside-click to close, and focus returned to the
 * button. It is not modal, so Tab can leave it, which also closes it.
 */
export function SiteMenu({
  items,
  email,
  availableFrom,
}: {
  items: NavItem[];
  email: string;
  availableFrom: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;

    panelRef.current?.querySelector<HTMLElement>("a[href]")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  function onBlur(event: React.FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget as Node | null;
    if (next && !rootRef.current?.contains(next)) setOpen(false);
  }

  return (
    <div ref={rootRef} onBlur={onBlur} className="md:relative">
      <m.button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={spring}
        className="label inline-flex h-10 items-center gap-2.5 rounded-full border-[1.5px] border-ink bg-ink px-4 text-paper"
      >
        Menu
        <span aria-hidden="true" className="relative block h-2.5 w-3.5">
          <span
            className={`absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-300 ease-[var(--ease-snap)] ${
              open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
            }`}
          />
          <span
            className={`absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-300 ease-[var(--ease-snap)] ${
              open ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"
            }`}
          />
        </span>
      </m.button>

      <AnimatePresence>
        {open && (
          <m.div
            ref={panelRef}
            id={panelId}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.25, ease: easeOut } }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.99, transition: { duration: 0.15, ease: easeOut } }}
            style={{ transformOrigin: "top right" }}
            className="absolute inset-x-4 top-[calc(100%+0.25rem)] z-50 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-3xl border-[1.5px] border-ink bg-paper p-3 shadow-[5px_6px_0_0_var(--color-ink)] md:inset-x-auto md:right-0 md:top-[calc(100%+0.75rem)] md:w-[22rem]"
          >
            <nav aria-label="Main">
              <ul className="flex flex-col">
                {items.map((item, index) => (
                  <m.li
                    key={item.label}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: easeOut, delay: reduce ? 0 : 0.03 * index }}
                    style={accentVars(itemAccents[index % itemAccents.length])}
                  >
                    <MenuRow item={item} index={index} onNavigate={() => setOpen(false)} />
                  </m.li>
                ))}
              </ul>
            </nav>

            <div className="mt-3 flex flex-col gap-2 border-t border-line px-3 pt-4 pb-2">
              <AvailableLine availableFrom={availableFrom} />
              <a
                href={`mailto:${email}`}
                className="label w-fit text-ink-muted underline decoration-1 underline-offset-4 hover:text-ink"
              >
                {email} <span aria-hidden="true">↗</span>
              </a>
              {/* The site-wide pause for the marquee and the role rotator
                  (WCAG 2.2.2). It lives here so it's reachable from every page. */}
              <div className="mt-2">
                <MotionToggle />
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuRow({
  item,
  index,
  onNavigate,
}: {
  item: NavItem;
  index: number;
  onNavigate: () => void;
}) {
  const number = String(index + 1).padStart(2, "0");
  const row =
    "flex items-center gap-4 rounded-xl px-3 py-2.5 font-display text-[1.875rem] font-semibold leading-none tracking-[-0.03em]";

  if (item.kind === "soon") {
    return (
      <div className={`${row} text-ink-muted`}>
        <span className="label w-6 tracking-normal">{number}</span>
        {item.label}
        <span className="sticker ml-auto rotate-3 bg-lime px-2 py-1 text-[0.625rem] text-ink shadow-none">
          Soon
        </span>
      </div>
    );
  }

  // In-page targets use a plain anchor: the browser's own fragment
  // navigation honours scroll-padding, so the section lands below the
  // sticky header. Next's Link scrolls it underneath.
  const Anchor = item.href.includes("#") ? "a" : Link;

  return (
    <Anchor
      href={item.href}
      onClick={onNavigate}
      className={`${row} group transition-[background-color,translate] duration-200 ease-[var(--ease-snap)] hover:translate-x-1 hover:bg-accent hover:text-on-accent focus-visible:bg-accent focus-visible:text-on-accent`}
    >
      <span className="label w-6 tracking-normal text-ink-muted group-hover:text-on-accent group-focus-visible:text-on-accent">
        {number}
      </span>
      {item.label}
      <span
        aria-hidden="true"
        className="ml-auto text-[1.25rem] transition-transform duration-200 ease-[var(--ease-snap)] group-hover:translate-x-0.5 group-hover:translate-y-0.5"
      >
        ↘
      </span>
    </Anchor>
  );
}
