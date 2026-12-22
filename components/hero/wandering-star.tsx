"use client";

import { useEffect, useRef } from "react";
import { useStill } from "@/lib/use-still";
import { StarSvg } from "./star-svg";

/**
 * The hero star doesn't like being scrolled past. When its slot reaches the
 * top of the window it jumps down and sits on the next heading, follows you
 * from section to section, and falls asleep if you stop. Scroll back up and
 * it goes home.
 *
 * It is placed in the document, not the window, so scrolling costs nothing:
 * JavaScript only runs when it decides to jump. With reduced or paused motion
 * the star never leaves the hero.
 */
const NAP_AFTER = 14_000;

export function WanderingStar() {
  const root = useRef<HTMLDivElement>(null);
  const still = useStill();

  useEffect(() => {
    const el = root.current!;
    const slot = document.querySelector<HTMLElement>("[data-intro-star]");
    if (still || !slot) return;
    const across = el.firstElementChild as HTMLElement,
      up = across.firstElementChild as HTMLElement,
      body = up.querySelector<HTMLElement>(".spark-body")!,
      face = up.querySelector<SVGGElement>(".spark-face")!;
    const seen = new Set<HTMLElement>();
    let perch: HTMLElement | null = null,
      out = false,
      leaping = false,
      gone = false,
      frame = 0,
      nap = 0,
      size = 64;

    /** The middle of the star when it sits on the end of a heading's first line. */
    function seat(heading: HTMLElement) {
      const range = document.createRange();
      range.selectNodeContents(heading);
      const lines = [...range.getClientRects()].filter((line) => line.width > 1);
      const top = Math.min(...lines.map((line) => line.top));
      const first = lines.filter((line) => line.top < top + 8);
      const type = parseFloat(getComputedStyle(heading).fontSize);
      const span = Math.max(46, Math.min(84, type * 1.12));
      const line = first.reduce((a, b) => (b.right > a.right ? b : a));
      return {
        x: Math.min(line.right - span * 0.4, document.documentElement.clientWidth - span * 0.6),
        y: line.top + (line.height - type) / 2 + type * 0.17 - span * 0.44,
        size: span,
      };
    }
    function home() {
      const box = slot!.getBoundingClientRect();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2, size: slot!.offsetWidth };
    }
    function put(at: { x: number; y: number; size: number }) {
      const origin = el.offsetParent?.getBoundingClientRect() ?? { x: -scrollX, y: -scrollY };
      size = at.size;
      el.style.setProperty("--size", `${at.size}px`);
      el.style.translate = `${at.x - origin.x}px ${at.y - origin.y}px`;
    }

    function leap(to: HTMLElement | null) {
      const now = out ? body.getBoundingClientRect() : null;
      const from = now ? { x: now.x + now.width / 2, y: now.y + now.height / 2, size } : home();
      const goal = to ? seat(to) : home();
      // Coming from somewhere you can't see, it drops in from the top instead.
      const hidden = from.y < -from.size || from.y > innerHeight + from.size;
      if (hidden) Object.assign(from, { x: goal.x + (goal.x > innerWidth / 2 ? -90 : 90), y: -goal.size, size: goal.size });
      perch = to;
      out = leaping = true;
      put(goal);
      el.dataset.out = "";
      slot!.dataset.away = "";
      wake();
      const dx = from.x - goal.x,
        dy = from.y - goal.y,
        k = from.size / goal.size,
        tilt = to ? 0 : 12,
        was = to && slot!.dataset.away !== undefined && k > 1.4 ? 12 : 0;
      const lift = hidden ? 0 : Math.min(150, 46 + Math.abs(dx) * 0.12);
      const apex = Math.min(dy, 0) - lift;
      const duration = Math.max(560, Math.min(960, 480 + Math.hypot(dx, dy) * 0.34));
      const delay = hidden ? 0 : 120;
      const rise = Math.sqrt(Math.max(1, dy - apex)),
        fall = Math.sqrt(Math.max(1, -apex));
      const spin = dx > 0 ? -360 : 360;
      if (!hidden)
        body.animate([{ scale: "1 1" }, { scale: "1.16 .78" }, { scale: "1 1" }], { duration: delay * 1.6, easing: "ease-in-out" });
      const timing: KeyframeAnimationOptions = { duration, delay, fill: "backwards" };
      across.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { ...timing, easing: "cubic-bezier(.35,.2,.65,.85)" });
      body.animate(
        [{ transform: `rotate(${was}deg) scale(${k})` }, { transform: `rotate(${spin + tilt}deg) scale(1)` }],
        { ...timing, easing: "cubic-bezier(.4,.1,.5,.95)" },
      );
      up
        .animate(
          [
            { transform: `translateY(${dy}px)`, easing: "cubic-bezier(.2,.6,.4,1)" },
            { transform: `translateY(${apex}px)`, offset: rise / (rise + fall), easing: "cubic-bezier(.6,0,.85,.5)" },
            { transform: "none" },
          ],
          timing,
        )
        .finished.then(
          () => {
            leaping = false;
            if (gone) return;
            if (perch === null) {
              out = false;
              delete el.dataset.out;
              delete slot!.dataset.away;
            } else squash();
            decide();
          },
          () => {},
        );
    }
    function squash() {
      body.animate(
        [
          { scale: "1.26 .68", easing: "ease-out" },
          { scale: ".9 1.13", offset: 0.36, easing: "ease-in-out" },
          { scale: "1.06 .95", offset: 0.66, easing: "ease-in-out" },
          { scale: "1 1" },
        ],
        { duration: 460 },
      );
    }

    function decide() {
      if (leaping || document.documentElement.dataset.intro) return;
      const top = slot!.getBoundingClientRect().top;
      if (top > (out ? 64 : 12)) {
        if (out) leap(null);
        return;
      }
      // The lowest heading in view is the one you're heading for.
      let next: HTMLElement | null = null;
      for (const heading of seen)
        if (!next || next.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING) next = heading;
      if (next && next !== perch) leap(next);
      else if (out && perch && seen.has(perch)) put(seat(perch));
    }
    function schedule() {
      wake();
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          decide();
        });
    }
    function wake() {
      if ("nap" in el.dataset) {
        delete el.dataset.nap;
        if (!leaping) squash();
      }
      clearTimeout(nap);
      if (out)
        nap = window.setTimeout(() => {
          if (out && !leaping) el.dataset.nap = "";
          face.style.transform = "";
        }, NAP_AFTER);
    }
    let glance = 0;
    function follow(event: PointerEvent) {
      if (!out || event.pointerType === "touch") return;
      wake();
      if (glance) return;
      glance = requestAnimationFrame(() => {
        glance = 0;
        const box = body.getBoundingClientRect();
        const dx = event.clientX - box.x - box.width / 2,
          dy = event.clientY - box.y - box.height / 2;
        const far = Math.hypot(dx, dy) + 90;
        face.style.transform = `translate(${(dx / far) * 7}px,${(dy / far) * 6}px)`;
      });
    }
    /** Poke it and it jumps. */
    function poke() {
      if (leaping) return;
      wake();
      up.animate(
        [
          { transform: "none", easing: "cubic-bezier(.2,.6,.4,1)" },
          { transform: `translateY(${-size * 0.9}px)`, easing: "cubic-bezier(.6,0,.85,.5)" },
          { transform: "none" },
        ],
        { duration: 520 },
      ).finished.then(squash, () => {});
      body.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 520, easing: "cubic-bezier(.3,.2,.5,1)" });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting) seen.add(target as HTMLElement);
          else seen.delete(target as HTMLElement);
        decide();
      },
      { rootMargin: "-110px 0px -18% 0px" },
    );
    document.querySelectorAll<HTMLElement>("main h2").forEach((heading) => observer.observe(heading));
    const resized = new ResizeObserver(schedule);
    resized.observe(document.body);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("pointermove", follow, { passive: true });
    body.addEventListener("pointerdown", poke);
    return () => {
      gone = true;
      observer.disconnect();
      resized.disconnect();
      removeEventListener("scroll", schedule);
      removeEventListener("pointermove", follow);
      body.removeEventListener("pointerdown", poke);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(glance);
      clearTimeout(nap);
      for (const part of [across, up, body]) part.getAnimations().forEach((animation) => animation.cancel());
      delete el.dataset.out;
      delete el.dataset.nap;
      delete slot.dataset.away;
    };
  }, [still]);

  return (
    <div className="wanderer" ref={root} aria-hidden="true">
      <div>
        <div>
          <span className="spark-body">
            <StarSvg />
          </span>
          <i>z</i>
          <i>z</i>
        </div>
      </div>
    </div>
  );
}
