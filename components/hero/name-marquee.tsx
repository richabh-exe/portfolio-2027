"use client";

import { Fragment, useEffect, useRef } from "react";

const starColors = ["text-orange", "text-lilac", "text-blue", "text-pink"];

/**
 * The name, huge, on a loop. The first copy is the page's only <h1>;
 * the rest are aria-hidden duplicates. Movement is pure CSS (see
 * .marquee-track in globals.css), so the h1 paints with the HTML and
 * is never hidden behind JavaScript. This component only adds the
 * off-screen pause.
 *
 * The track is two identical halves of four names, one per star colour,
 * so the loop seam is invisible. The first star is the one the hero
 * entrance lands (data-intro-star).
 */
export function NameMarquee({ name, id }: { name: string; id: string }) {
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

  const copies = starColors.length * 2;

  return (
    <div
      ref={ref}
      className="marquee overflow-hidden py-[0.06em] text-display"
      style={{ "--marquee-duration": "68s" } as React.CSSProperties}
    >
      <div className="marquee-track">
        {Array.from({ length: copies }, (_, index) => {
          const word = (
            <>
              {name}
              <span className="text-red">.</span>
            </>
          );
          // Order in which the wordmarks rise during the entrance.
          const introStyle = { "--intro-i": Math.min(index, 3) } as React.CSSProperties;
          return (
            <Fragment key={index}>
              {index === 0 ? (
                <h1 id={id} className="intro-word shrink-0 pl-[0.08em]" style={introStyle}>
                  {word}
                </h1>
              ) : (
                <span
                  aria-hidden="true"
                  className="intro-word shrink-0 pl-[0.08em]"
                  style={introStyle}
                >
                  {word}
                </span>
              )}
              <Star
                className={starColors[index % starColors.length]}
                intro={index === 0 ? "star" : "word"}
                style={introStyle}
              />
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

function Star({
  className,
  intro,
  style,
}: {
  className: string;
  intro: "star" | "word";
  style: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      data-intro-star={intro === "star" ? "" : undefined}
      className={`grid shrink-0 place-items-center px-[0.16em] ${intro === "word" ? "intro-word" : ""}`}
      style={style}
    >
      <svg
        viewBox="0 0 24 24"
        className={`marquee-star size-[0.42em] transition-transform duration-700 ease-[var(--ease-out-quint)] ${className}`}
      >
        <path
          fill="currentColor"
          d="M12 0c.9 6.6 4.8 10.6 12 12-7.2 1.4-11.1 5.4-12 12-.9-6.6-4.8-10.6-12-12C7.2 10.6 11.1 6.6 12 0Z"
        />
      </svg>
    </span>
  );
}
