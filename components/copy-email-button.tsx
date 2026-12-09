"use client";

import { useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { toast } from "@/lib/toast";

const spring = { type: "spring", stiffness: 600, damping: 24 } as const;

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      toast(`Copied ${email}`);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (permissions, insecure context).
      toast(`Couldn’t copy. It’s ${email}`, "error");
    }
  }

  return (
    <m.button
      type="button"
      onClick={copy}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={spring}
      className="label relative inline-flex h-10 items-center justify-center gap-2 overflow-hidden rounded-full border-[1.5px] border-ink bg-paper transition-colors hover:bg-lime max-sm:w-10 sm:px-4"
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
        {copied ? (
          <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        ) : (
          <g fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="5" y="5" width="8.5" height="8.5" rx="1.5" />
            <path d="M3 10.5V3.5A1 1 0 0 1 4 2.5h6.5" />
          </g>
        )}
      </svg>
      {/* Fixed width so the button doesn't jump when the label changes.
          On phones the label is visually hidden and the icon carries it. */}
      <span className="relative grid max-sm:sr-only">
        <span className="invisible col-start-1 row-start-1">Copy email</span>
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            key={copied ? "copied" : "copy"}
            className="col-start-1 row-start-1"
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={spring}
          >
            {copied ? "Copied" : "Copy email"}
          </m.span>
        </AnimatePresence>
      </span>
    </m.button>
  );
}
