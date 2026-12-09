"use client";

import { useRef, useState } from "react";

const WORD = "Weight";
const LIGHT = 300;
const HEAVY = 900;

/**
 * Each letter's weight follows the pointer: heavier the closer it is.
 * It is a slider underneath (role="slider"), so arrow keys move the
 * same "pointer" across the word. Weights are written straight to CSS
 * variables, so a pointer move never re-renders React.
 */
export function WeightExperiment({ alternate }: { alternate: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const lettersRef = useRef<HTMLSpanElement[]>([]);
  const [position, setPosition] = useState<number | null>(null);

  function apply(fraction: number | null) {
    const stage = stageRef.current;
    if (!stage) return;
    const box = stage.getBoundingClientRect();
    const x = fraction === null ? null : box.left + fraction * box.width;
    const reach = box.width * (alternate ? 0.54 : 0.22);
    for (const letter of lettersRef.current) {
      if (!letter) continue;
      let weight = LIGHT;
      if (x !== null) {
        const r = letter.getBoundingClientRect();
        const distance = Math.abs(r.left + r.width / 2 - x);
        const t = Math.max(0, 1 - distance / reach);
        weight = LIGHT + (HEAVY - LIGHT) * t * t * (3 - 2 * t);
      }
      letter.style.setProperty("--w", String(Math.round(weight)));
    }
  }

  function fromPointer(event: React.PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect();
    apply(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)));
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const step = event.shiftKey ? 0.2 : 0.08;
    let next = position ?? 0.5;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next += step;
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next -= step;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 1;
    else return;
    event.preventDefault();
    next = Math.min(1, Math.max(0, next));
    setPosition(next);
    apply(next);
  }

  return (
    <div
      ref={stageRef}
      role="slider"
      tabIndex={0}
      aria-label="Weight experiment: position of the pointer across the word"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((position ?? 0.5) * 100)}
      onPointerMove={fromPointer}
      onPointerDown={fromPointer}
      onPointerLeave={() => apply(null)}
      onFocus={() => {
        setPosition(0.5);
        apply(0.5);
      }}
      onBlur={() => {
        setPosition(null);
        apply(null);
      }}
      onKeyDown={onKeyDown}
      className="lab-stage grid h-full w-full cursor-crosshair touch-pan-y place-items-center rounded-[inherit] select-none"
    >
      <span aria-hidden="true" className="flex text-[clamp(3rem,9vw,5.5rem)] leading-none tracking-[-0.04em]">
        {WORD.split("").map((char, index) => (
          <span
            key={index}
            ref={(element) => {
              if (element) lettersRef.current[index] = element;
            }}
            className="weight-letter"
          >
            {char}
          </span>
        ))}
      </span>
    </div>
  );
}
