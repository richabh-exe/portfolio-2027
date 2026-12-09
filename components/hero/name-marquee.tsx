"use client";

import { useRef } from "react";
import { useStill } from "@/lib/use-still";

export function NameMarquee({ name, id }: { name: string; id: string }) {
  const star = useRef<SVGSVGElement>(null);
  const still = useStill();

  function flick() {
    if (still || !star.current) return;
    star.current.getAnimations().forEach((animation) => animation.cancel());
    star.current.animate(
      [{ transform: "rotate(0) scale(1)" }, { transform: "rotate(106deg) scale(.84)", offset: .65 }, { transform: "rotate(90deg) scale(1)" }],
      { duration: 480, easing: "cubic-bezier(.2,.8,.3,1)" },
    );
  }

  return (
    <div className="signature">
      <h1 id={id} className="intro-word">{name}<span>.</span></h1>
      <button type="button" data-intro-star="" onClick={flick} aria-label="Spin the orange star">
        <svg ref={star} viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M12 0c.9 6.6 4.8 10.6 12 12-7.2 1.4-11.1 5.4-12 12-.9-6.6-4.8-10.6-12-12C7.2 10.6 11.1 6.6 12 0Z" />
        </svg>
      </button>
    </div>
  );
}
