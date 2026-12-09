"use client";

import { useEffect, useRef } from "react";
import { useStill } from "@/lib/use-still";

const STAR =
  "M12 0c.9 6.6 4.8 10.6 12 12-7.2 1.4-11.1 5.4-12 12-.9-6.6-4.8-10.6-12-12C7.2 10.6 11.1 6.6 12 0Z";

/**
 * Drag the star; let go and a damped spring brings it home. A tiny
 * integrator runs in requestAnimationFrame only while the star is
 * moving, and stops when it settles. Arrow keys pull it the same way.
 * With reduced or paused motion, it returns home without bouncing.
 */
export function SpringExperiment({ alternate }: { alternate: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLButtonElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const state = useRef({
    x: 0, y: 0, vx: 0, vy: 0,
    dragging: false, pointer: -1, ox: 0, oy: 0,
    frame: 0, last: 0, moveAt: 0,
  });
  const still = useStill();
  const stillRef = useRef(still);
  useEffect(() => {
    stillRef.current = still;
  }, [still]);

  useEffect(() => () => cancelAnimationFrame(state.current.frame), []);

  function draw() {
    const { x, y } = state.current;
    starRef.current?.style.setProperty("translate", `${x}px ${y}px`);
    starRef.current?.style.setProperty("rotate", `${x * 0.25}deg`);
    lineRef.current?.setAttribute("x2", String(x));
    lineRef.current?.setAttribute("y2", String(y));
  }

  function release() {
    const s = state.current;
    cancelAnimationFrame(s.frame);
    if (stillRef.current) {
      Object.assign(s, { x: 0, y: 0, vx: 0, vy: 0 });
      draw();
      return;
    }
    s.last = performance.now();
    // Cap a hard flick so the star stays near its tile.
    const speed = Math.hypot(s.vx, s.vy);
    if (speed > 1600) {
      s.vx *= 1600 / speed;
      s.vy *= 1600 / speed;
    }
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - s.last) / 1000);
      s.last = now;
      // Playful but quick to settle: roughly bounce 0.2 at 0.5s.
      const stiffness = alternate ? 320 : 130;
      const damping = alternate ? 24 : 13;
      s.vx += (-stiffness * s.x - damping * s.vx) * dt;
      s.vy += (-stiffness * s.y - damping * s.vy) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      draw();
      const settled = Math.hypot(s.x, s.y) < 0.4 && Math.hypot(s.vx, s.vy) < 2;
      if (settled) {
        Object.assign(s, { x: 0, y: 0, vx: 0, vy: 0 });
        draw();
      } else {
        s.frame = requestAnimationFrame(step);
      }
    };
    s.frame = requestAnimationFrame(step);
  }

  function limit(dx: number, dy: number) {
    const stage = stageRef.current?.getBoundingClientRect();
    const max = stage ? Math.min(stage.width, stage.height) * 0.38 : 120;
    const distance = Math.hypot(dx, dy);
    if (distance <= max) return [dx, dy];
    // Rubber-band past the edge instead of stopping dead.
    const eased = max + (distance - max) * 0.25;
    return [(dx / distance) * eased, (dy / distance) * eased];
  }

  function onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    const s = state.current;
    if (s.dragging) return; // a second finger doesn't steal the star
    cancelAnimationFrame(s.frame);
    event.currentTarget.setPointerCapture(event.pointerId);
    Object.assign(s, {
      dragging: true,
      pointer: event.pointerId,
      ox: event.clientX - s.x,
      oy: event.clientY - s.y,
      vx: 0,
      vy: 0,
      moveAt: performance.now(),
    });
  }

  function onPointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const s = state.current;
    if (!s.dragging || event.pointerId !== s.pointer) return;
    const now = performance.now();
    const [x, y] = limit(event.clientX - s.ox, event.clientY - s.oy);
    const dt = Math.max(1, now - s.moveAt) / 1000;
    // Keep the throw: the spring starts from the release velocity.
    s.vx = (x - s.x) / dt;
    s.vy = (y - s.y) / dt;
    Object.assign(s, { x, y, moveAt: now });
    draw();
  }

  function onPointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    const s = state.current;
    if (!s.dragging || event.pointerId !== s.pointer) return;
    s.dragging = false;
    if (performance.now() - s.moveAt > 80) {
      s.vx = 0;
      s.vy = 0;
    }
    release();
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const pull = 70;
    const map: Record<string, [number, number]> = {
      ArrowLeft: [-pull, 0],
      ArrowRight: [pull, 0],
      ArrowUp: [0, -pull],
      ArrowDown: [0, pull],
    };
    const vector = map[event.key];
    if (!vector) return;
    event.preventDefault();
    const s = state.current;
    cancelAnimationFrame(s.frame);
    [s.x, s.y] = limit(vector[0], vector[1]);
    s.vx = 0;
    s.vy = 0;
    draw();
    release();
  }

  return (
    <div ref={stageRef} className="lab-stage relative grid h-full w-full place-items-center overflow-hidden rounded-[inherit]">
      <svg aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 size-0 overflow-visible">
        <line ref={lineRef} x1="0" y1="0" x2="0" y2="0" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 4" />
        <circle r="4" className="fill-ink" />
      </svg>
      <button
        ref={starRef}
        type="button"
        aria-label="Spring star. Use the arrow keys to pull it; it springs back."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className="relative grid size-20 cursor-grab touch-none place-items-center rounded-full active:cursor-grabbing md:size-24"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-full text-orange drop-shadow-[3px_3px_0_var(--color-ink)]">
          <path fill="currentColor" stroke="var(--color-ink)" strokeWidth="0.6" d={STAR} />
        </svg>
      </button>
    </div>
  );
}
