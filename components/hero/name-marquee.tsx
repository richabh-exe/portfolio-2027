"use client";

import { useEffect, useRef } from "react";
import { useStill } from "@/lib/use-still";

export function NameMarquee({ name, id }: { name: string; id: string }) {
  const grip = useRef<HTMLButtonElement>(null);
  const spark = useRef<HTMLSpanElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const still = useStill();

  useEffect(() => {
    const button = grip.current!,
      body = spark.current!,
      face = eyes.current!;
    button.disabled = still;
    button.title = still ? "" : "Drag me or click to spin";
    if (still) {
      face.style.transform = "";
      body.style.transform = "";
      body.getAnimations().forEach((animation) => animation.cancel());
      return;
    }
    let frame = 0;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(button);
    function follow(event: PointerEvent) {
      if (!visible || !event.isPrimary || event.pointerType === "touch" || drag.current || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = button.getBoundingClientRect();
        const dx = event.clientX - rect.x - rect.width / 2,
          dy = event.clientY - rect.y - rect.height / 2;
        const distance = Math.hypot(dx, dy) + 150;
        face.style.transform = `translate(${(dx / distance) * 6}px,${(dy / distance) * 6}px)`;
      });
    }
    window.addEventListener("pointermove", follow);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", follow);
    };
  }, [still]);

  function spin() {
    const body = spark.current!;
    if (still) return;
    body.getAnimations().forEach((a) => a.cancel());
    body.animate(
      [
        { transform: "rotate(0) scale(1)" },
        { transform: "rotate(-18deg) scale(1.14,.82)", offset: 0.16 },
        { transform: "translateY(-12%) rotate(320deg) scale(.96,1.04)", offset: 0.68 },
        { transform: "rotate(372deg) scale(1.04,.96)", offset: 0.86 },
        { transform: "rotate(360deg)" },
      ],
      { duration: 740, easing: "cubic-bezier(.2,.6,.3,1)" },
    );
  }

  return (
    <div className="signature">
      <h1 id={id} className="intro-word">
        {name}
        <span>.</span>
      </h1>
      <button
        type="button"
        ref={grip}
        data-intro-star=""
        aria-label="Spin the orange star"
        onClick={(event) => {
          if (event.detail === 0) spin();
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || still) return;
          const body = spark.current!;
          body.getAnimations().forEach((a) => a.cancel());
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          body.style.transform = "scale(.94)";
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start || start.id !== event.pointerId || still) return;
          const dx = event.clientX - start.x,
            dy = event.clientY - start.y;
          const resistance = 1 + Math.hypot(dx, dy) / 165;
          spark.current!.style.transform = `translate(${dx / resistance}px,${dy / resistance}px) rotate(${(dx / resistance) * 0.34}deg) scale(.96,1.04)`;
        }}
        onPointerUp={(event) => {
          const start = drag.current;
          if (!start || start.id !== event.pointerId) return;
          const click = Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5;
          drag.current = null;
          const body = spark.current!;
          const transform = body.style.transform;
          body.style.transform = "";
          if (still) return;
          if (click) spin();
          else
            body.animate([{ transform }, { transform: "none" }], {
              duration: 680,
              easing: CSS.supports("animation-timing-function: linear(0,1)")
                ? "linear(0,.5 12%,1.12 30%,.97 54%,1.01 75%,1)"
                : "cubic-bezier(.2,1.5,.4,1)",
            });
        }}
        onLostPointerCapture={() => {
          drag.current = null;
          spark.current!.style.transform = "";
        }}
      >
        <span className="spark-body" ref={spark}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <image href="/spark.webp" width="100" height="100" />
            <g ref={eyes} className="spark-face" fill="#241407">
              <ellipse cx="43" cy="44" rx="3.25" ry="7.1" />
              <ellipse cx="58" cy="44" rx="3.25" ry="7.1" />
              <path
                d="M37 55 Q49 74 64 55"
                stroke="#241407"
                strokeWidth="3.2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </svg>
        </span>
      </button>
    </div>
  );
}
