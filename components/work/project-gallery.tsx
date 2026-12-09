"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Slide } from "@/lib/project-galleries";

export function ProjectGallery({ name, slug, slides, featured = false }: {
  name: string; slug: string; slides: Slide[]; featured?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[index];
  function step(direction: number) {
    setIndex((current) => (current + direction + slides.length) % slides.length);
  }

  return (
    <figure className="project-gallery" aria-label={name + " screenshots"} tabIndex={0}
      onKeyDown={(event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }}>
      <div className={"gallery-mat mat-" + slug} onTouchStart={(event) => {
        start.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      }} onTouchCancel={() => { start.current = null; }} onTouchEnd={(event) => {
        if (!start.current) return;
        const dx = event.changedTouches[0].clientX - start.current.x;
        const dy = event.changedTouches[0].clientY - start.current.y;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
        start.current = null;
      }}>
        <Image src={slide.image} alt={name + " — " + slide.title + ". " + slide.caption}
          sizes={featured ? "(min-width: 1440px) 1080px, 86vw" : "(min-width: 900px) 42vw, 88vw"} draggable={false} />
      </div>
      <figcaption>
        <div aria-live="polite" aria-atomic="true">
          <p className="gallery-label"><span aria-hidden="true">✦</span> {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")} <b>{slide.title}</b></p>
          <p className="gallery-caption">{slide.caption} <a className="editorial-link" href={slide.image.src} target="_blank" rel="noreferrer" aria-label={"Open full-size " + name + " screenshot in a new tab"}>Full size ↗</a></p>
        </div>
        <div className="gallery-controls">
          <button type="button" onClick={() => step(-1)} aria-label={"Previous " + name + " screenshot"}>←</button>
          <button type="button" onClick={() => step(1)} aria-label={"Next " + name + " screenshot"}>→</button>
        </div>
      </figcaption>
    </figure>
  );
}
