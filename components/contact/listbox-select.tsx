"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type SelectOption = { value: string; label: string };

/** Row height (44px touch target) and panel chrome, for the flip check. */
const ROW = 44;
const CHROME = 24;
/** The sticky header's height plus a little air; a list flipped upward must clear it. */
const HEADER = 80;

/**
 * A select drawn on paper instead of the operating system's list.
 *
 * WAI-ARIA "select-only combobox": focus stays on the trigger, the
 * highlighted option is announced through aria-activedescendant, and a
 * hidden input carries the value into the form. It keeps the keys a
 * native select has: arrows, Home/End, Enter/Space, Esc, Tab, and
 * type-ahead.
 */
export function ListboxSelect({
  id,
  name,
  labelId,
  options,
  defaultValue = "",
  className,
}: {
  id: string;
  name: string;
  labelId: string;
  options: SelectOption[];
  defaultValue?: string;
  className?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [above, setAbove] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", timer: undefined as ReturnType<typeof setTimeout> | undefined });
  const listId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const optionId = (index: number) => `${listId}-option-${index}`;

  // Close on a press anywhere else. Focus stays where the visitor put it.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => () => clearTimeout(typed.current.timer), []);

  function show(index = selectedIndex) {
    // Open upward only when the list would run off the bottom and fits
    // whole above, clear of the sticky header. Otherwise the page scrolls.
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const needed = options.length * ROW + CHROME;
      const below = window.innerHeight - rect.bottom;
      setAbove(below < needed && rect.top - HEADER >= needed);
    }
    setActive(index);
    setOpen(true);
  }

  function choose(index: number) {
    setValue(options[index].value);
    setOpen(false);
  }

  /** Type-ahead: jump to the next option that starts with what was typed. */
  function match(key: string) {
    const state = typed.current;
    clearTimeout(state.timer);
    state.text += key.toLowerCase();
    state.timer = setTimeout(() => (state.text = ""), 600);

    const from = open ? active : selectedIndex;
    const repeat = state.text.length > 1 && [...state.text].every((char) => char === state.text[0]);
    const query = repeat ? state.text[0] : state.text;
    const start = state.text.length === 1 || repeat ? from + 1 : from;
    for (let step = 0; step < options.length; step++) {
      const index = (start + step) % options.length;
      if (options[index].label.toLowerCase().startsWith(query)) return index;
    }
    return -1;
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const last = options.length - 1;
    const { key, altKey } = event;

    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        show();
      } else if (key === "Home" || key === "End") {
        event.preventDefault();
        show(key === "Home" ? 0 : last);
      } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !altKey) {
        const index = match(key);
        if (index >= 0) show(index);
      }
      return;
    }

    switch (key) {
      case "ArrowDown":
        event.preventDefault();
        setActive((index) => Math.min(index + 1, last));
        break;
      case "ArrowUp":
        event.preventDefault();
        if (altKey) choose(active);
        else setActive((index) => Math.max(index - 1, 0));
        break;
      case "Home":
      case "PageUp":
        event.preventDefault();
        setActive(0);
        break;
      case "End":
      case "PageDown":
        event.preventDefault();
        setActive(last);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(active);
        break;
      case "Escape":
        event.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        // Same as a native select: keep the highlighted option, then move on.
        choose(active);
        break;
      default:
        if (key.length === 1 && !event.ctrlKey && !event.metaKey && !altKey) {
          const index = match(key);
          if (index >= 0) setActive(index);
        }
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <input type="hidden" name={name} value={value} />

      <div
        ref={triggerRef}
        id={id}
        role="combobox"
        tabIndex={0}
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? optionId(active) : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        className={cn("flex cursor-pointer items-center justify-between gap-4 select-none", className)}
      >
        <span className="truncate">{options[selectedIndex]?.label}</span>
        <span
          aria-hidden="true"
          className={cn(
            "shrink-0 text-lg transition-[rotate] duration-200 ease-[var(--ease-out-quint)]",
            open && "rotate-180",
          )}
        >
          ↓
        </span>
      </div>

      {/* Always mounted, shown with CSS transitions so a quick close-and-reopen
          retargets instead of restarting. Motion rules (docs/design-rules.md):
          open 250ms from 0.97 (@starting-style), close 150ms to 0.99, origin at
          the trigger. display flips to none after the exit (allow-discrete),
          which also takes the closed list out of the accessibility tree. */}
      <ul
        id={listId}
        role="listbox"
        aria-labelledby={labelId}
        tabIndex={-1}
        data-open={open || undefined}
        // Pressing an option must not blur the trigger (which closes the list).
        onMouseDown={(event) => event.preventDefault()}
        className={cn(
          // Concentric with the rows: 0.75rem row + 6px padding + 1.5px border.
          "absolute inset-x-0 z-20 hidden flex-col rounded-[1.25rem] border-[1.5px] border-ink bg-paper p-1.5 shadow-[4px_5px_0_0_var(--color-ink)]",
          // From sm up the list is narrower. From md, where the form sits well inside the
          // page gutter, it shifts left so the option text lines up with the value.
          "sm:right-auto sm:w-72 md:-left-[19.5px]",
          "scale-[0.99] opacity-0 transition-[display,opacity,scale,translate] transition-discrete duration-150 ease-[var(--ease-out-quint)]",
          "data-open:flex data-open:scale-100 data-open:opacity-100 data-open:duration-250",
          "starting:data-open:scale-[0.97] starting:data-open:opacity-0",
          above
            ? "bottom-[calc(100%+0.5rem)] origin-bottom-left starting:data-open:translate-y-1"
            : "top-[calc(100%+0.5rem)] origin-top-left starting:data-open:-translate-y-1",
        )}
      >
        {options.map((option, index) => {
          const selected = index === selectedIndex;
          return (
            <li
              key={option.value || "none"}
              id={optionId(index)}
              role="option"
              aria-selected={selected}
              onPointerMove={() => active !== index && setActive(index)}
              onClick={() => choose(index)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-xl px-3 text-lg tracking-[-0.01em]",
                index === active && "bg-lime",
                selected && "font-semibold",
              )}
            >
              {option.label}
              {selected && (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 shrink-0">
                  <path
                    fill="currentColor"
                    d="M12 0c.9 6.6 4.8 10.6 12 12-7.2 1.4-11.1 5.4-12 12-.9-6.6-4.8-10.6-12-12C7.2 10.6 11.1 6.6 12 0Z"
                  />
                </svg>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
