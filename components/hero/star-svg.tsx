import type { Ref } from "react";

/** The hero star. Its body is a render; the face is drawn, so it can look around. */
export function StarSvg({ eyes }: { eyes?: Ref<SVGGElement> }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <image href="/spark.webp" width="100" height="100" />
      <g ref={eyes} className="spark-face" fill="#241407">
        <ellipse cx="43" cy="44" rx="3.25" ry="7.1" />
        <ellipse cx="58" cy="44" rx="3.25" ry="7.1" />
        <path d="M37 55 Q49 74 64 55" stroke="#241407" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}
