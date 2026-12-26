"use client";

import { useEffect, useRef } from "react";
import { skills } from "@/lib/content";

const starColors = ["text-orange", "text-lilac", "text-blue", "text-pink", "text-green"];
const STAR =
  "M12 0c.9 6.6 4.8 10.6 12 12-7.2 1.4-11.1 5.4-12 12-.9-6.6-4.8-10.6-12-12C7.2 10.6 11.1 6.6 12 0Z";

/**
 * The skills, on a loop, separated by ✦. Screen readers get the list
 * once; the moving band is decorative. Same CSS loop as the hero name:
 * it pauses on hover, off-screen and when motion is paused, and it is
 * still under reduced motion.
 */
export function SkillsMarquee() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset.offscreen = String(!entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const half = (copy: number) =>
    skills.map((skill, index) => (
      <span key={`${copy}-${skill}`} className="flex shrink-0 items-center">
        <span className="px-[0.45em] whitespace-nowrap">{skill}</span>
        <svg viewBox="0 0 24 24" className={`size-[0.42em] ${starColors[index % starColors.length]}`}>
          <path fill="currentColor" d={STAR} />
        </svg>
      </span>
    ));

  return (
    <section aria-label="Skills" className="defer-render py-10 md:py-14 [contain-intrinsic-size:auto_220px]">
      <ul className="sr-only">
        {skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
      <div
        ref={ref}
        aria-hidden="true"
        className="marquee overflow-hidden border-y-[1.5px] border-ink py-5 font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-none font-semibold tracking-[-0.03em] md:py-7"
        style={{ "--marquee-duration": "60s" } as React.CSSProperties}
      >
        <div className="marquee-track">
          {half(0)}
          {half(1)}
        </div>
      </div>
    </section>
  );
}
