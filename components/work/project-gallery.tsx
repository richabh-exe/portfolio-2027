"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import type { Slide } from "@/lib/project-galleries";

type Props = {
  name: string;
  slug: string;
  slides: Slide[];
  featured?: boolean;
  expandable?: boolean;
};

export function ProjectGallery({ name, slug, slides, featured = false, expandable = false }: Props) {
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const zoom = useRef<HTMLDialogElement>(null);
  const [enlarged, setEnlarged] = useState(false);
  const slide = slides[index];

  function step(direction: number) {
    setIndex((current) => (current + direction + slides.length) % slides.length);
  }

  function navigate(event: KeyboardEvent) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  }

  const swipe = {
    onTouchStart(event: TouchEvent) {
      start.current =
        event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(event: TouchEvent) {
      if (!start.current) return;
      const dx = event.changedTouches[0].clientX - start.current.x;
      const dy = event.changedTouches[0].clientY - start.current.y;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
      start.current = null;
    },
  };

  function open() {
    setEnlarged(true);
    zoom.current?.showModal();
  }

  const alt = name + " — " + slide.title + ". " + slide.caption;
  const controls = (
    <div className="gallery-controls">
      <button type="button" onClick={() => step(-1)} aria-label={"Previous " + name + " screenshot"}>
        ←
      </button>
      <button type="button" onClick={() => step(1)} aria-label={"Next " + name + " screenshot"}>
        →
      </button>
    </div>
  );
  const caption = (showOriginal: boolean) => (
    <div aria-live="polite" aria-atomic="true">
      <p className="gallery-label">
        <span aria-hidden="true">✦</span> {String(index + 1).padStart(2, "0")} /{" "}
        {String(slides.length).padStart(2, "0")} <b>{slide.title}</b>
      </p>
      <p className="gallery-caption">
        {slide.caption}{" "}
        {showOriginal && (
          <a
            className="editorial-link"
            href={slide.image.src}
            target="_blank"
            rel="noreferrer"
            aria-label={"Open full-size " + name + " screenshot in a new tab"}
          >
            Full size ↗
          </a>
        )}
      </p>
    </div>
  );
  const image = (
    <Image
      placeholder={expandable ? "blur" : "empty"}
      src={slide.image}
      alt={alt}
      sizes={featured ? "(min-width: 1440px) 1080px, 86vw" : "(min-width: 1000px) 55vw, 92vw"}
      draggable={false}
    />
  );

  return (
    <>
      <figure
        className="project-gallery"
        aria-label={name + " screenshots"}
        tabIndex={expandable ? undefined : 0}
        onKeyDown={navigate}
      >
        <div className={"gallery-mat mat-" + slug} {...swipe}>
          {expandable ? (
            <button
              type="button"
              className="expand-screen"
              aria-haspopup="dialog"
              aria-label={"Enlarge " + name + " screenshot"}
              onClick={open}
            >
              {image}
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7" />
              </svg>
            </button>
          ) : (
            image
          )}
        </div>
        <figcaption>
          {caption(!expandable)}
          {controls}
        </figcaption>
      </figure>
      {expandable && (
        <dialog
          className="screen-viewer"
          ref={zoom}
          onKeyDown={navigate}
          onClose={() => setEnlarged(false)}
          aria-label={name + " gallery"}
        >
          <div className="viewer-head">
            <strong>{name}</strong>
            <button type="button" className="action-pill" onClick={() => zoom.current?.close()}>
              Close ×
            </button>
          </div>
          {enlarged && (
            <div className="viewer-image" {...swipe}>
              <Image
                placeholder="blur"
                src={slide.image}
                alt={alt}
                sizes="96vw"
                loading="eager"
                draggable={false}
              />
            </div>
          )}
          <div className="viewer-foot">
            {caption(true)}
            {controls}
          </div>
        </dialog>
      )}
    </>
  );
}
