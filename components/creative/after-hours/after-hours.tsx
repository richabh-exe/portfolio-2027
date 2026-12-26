"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import Link from "next/link";
import { ProjectGallery } from "@/components/work/project-gallery";
import { galleries } from "@/lib/project-galleries";
import { site, type Project } from "@/lib/content";
import { defaults, end, shifts, steps, stops } from "./chapters";
import { Controls, Contours } from "./controls";
import { RETURN_KEY } from "@/lib/creative-entry";
import { Inside } from "./inside";
import type { Part, Stage, StageEvents } from "./stage";
import { createSound, type Effect } from "./sound";
import type { Pin, WorldNote } from "./worlds/world";

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: site.location.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      style={{ transform: `rotate(${angle}deg)` }}
    >
      <path d="M3 12h17M13 4l8 8-8 8" />
    </svg>
  );
}

/** False while rendering on the server, so the page it sends has nothing switched off. */
const never = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );

/**
 * Without JavaScript nothing can bring the chapters in one at a time, so they
 * follow the opening frame as an ordinary page. Controls that need a script go.
 */
const plain = `
.track,.tools,.time,footer,.hint,.copy :is(button,.choices,.tuner){display:none}
.studio{position:relative;inset:auto;overflow:visible;padding-top:100svh;background-attachment:fixed}
.splash,.machine{position:fixed}
.copy,.copy.right{position:relative;inset:auto;width:auto;height:auto;opacity:1;align-items:flex-start;text-align:left;padding:clamp(44px,8vh,96px) 8%;background:#241b17;color:#fff5d9}
.variants span{grid-area:auto;margin-bottom:.8em}
.variants [aria-hidden]{visibility:visible}
.fallback{position:relative;left:auto;bottom:auto;transform:none;display:block;text-align:left;padding:clamp(44px,8vh,96px) 8%;background:#241b17;color:#ffd25c;text-decoration:underline}
`;

function markReturn() {
  try {
    sessionStorage.setItem(RETURN_KEY, "1");
  } catch {}
}

export function AfterHours() {
  // The poster is the first thing to see, but only the stylesheet names it.
  // Ask for it with the first files instead of after the CSS.
  preload("/creative/after-hours.webp", { as: "image", fetchPriority: "high" });
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const sound = useRef<ReturnType<typeof createSound> | null>(null);
  const [audio, setAudio] = useState(false);
  const gallery = useRef<HTMLDialogElement>(null);
  const [project, setProject] = useState<Project>();
  const [settings, setSettings] = useState(defaults);
  const [active, setActive] = useState(0);
  const hydrated = useHydrated();
  const [time, setTime] = useState("");
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const still = paused || reduced;
  const sceneRef = useRef<Stage | undefined>(undefined);
  const machine = useRef<HTMLDivElement>(null);
  const hintBox = useRef<HTMLSpanElement>(null);
  const [hint, setHint] = useState("");
  const [lit, setLit] = useState(true);
  // The trip through the glass: out, then falling, in, and leaving.
  const [dive, setDive] = useState<"out" | "falling" | "in" | "leaving">("out");
  const [note, setNote] = useState<WorldNote>({ text: "" });
  const [change, setChange] = useState<{ value: number; was: number } | null>(null);
  const pinned = useRef<HTMLDivElement>(null);
  const away = dive !== "out";
  const room = stops[active].world ?? (stops[active].wall ? "wall" : undefined);
  const events = useRef<Omit<StageEvents, "world"> & { onPin: (pin: Pin) => void }>(null);
  const position = useRef(0);
  // Where a button or arrow key is taking the page, until it gets there. The
  // next press counts from here, not from the chapter on screen, so it isn't lost.
  const heading = useRef<number | null>(null);
  /** Lines the page up with a chapter once scrolling stops. */
  const settleSoon = useRef(() => {});

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    const tick = () => setTime(clock.format(Date.now()));
    const timer = window.setInterval(tick, 10000);
    let cancelled = false;
    const init = requestAnimationFrame(() => {
      tick();
      sync();
      try {
        setPaused(localStorage.getItem("motion") === "paused");
      } catch {}
    });
    media.addEventListener("change", sync);
    const surface = canvas.current!,
      control = handle.current!;
    let scene: Stage | undefined;
    const lost = (event: Event) => {
      event.preventDefault();
      scene?.reset();
      setReady(false);
      setDive("out");
    };
    const restored = () => setReady(true);
    surface.addEventListener("webglcontextlost", lost);
    surface.addEventListener("webglcontextrestored", restored);
    import("./stage")
      .then(({ createStage }) => {
        if (cancelled) return;
        const fonts = getComputedStyle(document.documentElement);
        const family = (name: string) => fonts.getPropertyValue(name).trim() || "sans-serif";
        scene = createStage(surface, control, machine.current!, {
          onHover: (...args) => events.current?.onHover(...args),
          onPress: (part) => events.current?.onPress(part),
          onTune: (...args) => events.current?.onTune(...args),
          onTuned: (station) => events.current?.onTuned(station),
          onInside: (inside) => events.current?.onInside(inside),
          world: {
            say: setNote,
            pin: (next) => events.current?.onPin(next),
            play: (name) => sound.current?.play(name),
            fonts: { display: family("--display"), note: family("--slip"), sans: family("--sans") },
          },
        });
        sceneRef.current = scene;
        if (document.documentElement.dataset.entry) scene.greet("wait");
        if (process.env.NODE_ENV === "development") Object.assign(window, { afterHours: scene });
        return scene.started.then(() => {
          if (!cancelled && !surface.getContext("webgl2")?.isContextLost()) setReady(true);
        });
      })
      .catch(() => {
        if (!cancelled) setReady(false);
      });

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      cancelAnimationFrame(init);
      media.removeEventListener("change", sync);
      surface.removeEventListener("webglcontextlost", lost);
      surface.removeEventListener("webglcontextrestored", restored);
      scene?.dispose();
      sceneRef.current = undefined;
      sound.current?.dispose();
      sound.current = null;
    };
  }, []);
  useEffect(() => {
    const root = stage.current!;
    const chapters = root.querySelectorAll<HTMLElement>(".copy");
    let settle = 0,
      anchor = Math.round(position.current);
    function onScroll() {
      schedule();
      settleSoon.current();
    }
    settleSoon.current = () => {
      if (!matchMedia("(pointer: fine)").matches) return;
      clearTimeout(settle);
      // Native mandatory snapping can discard a small wheel notch. Let
      // continuous gestures scrub freely and settle only once they stop.
      settle = window.setTimeout(() => {
        const step = (document.documentElement.scrollHeight - innerHeight) / end;
        const current = scrollY / step;
        const distance = current - anchor;
        // This timer can outlive one move and fire at the start of the next.
        // Finish that move, or the page would go back and the press be lost.
        anchor =
          heading.current ??
          (Math.abs(distance) > 0.06 && Math.abs(distance) < 0.5
            ? anchor + Math.sign(distance)
            : Math.round(current));
        anchor = Math.max(0, Math.min(end, anchor));
        if (Math.abs(current - anchor) * step > 1) {
          window.scrollTo({ top: anchor * step, behavior: still ? "instant" : "smooth" });
        }
      }, 180);
    };
    let frame = 0,
      last = performance.now();
    function paint(now: number) {
      frame = 0;
      // A frame can be stamped just before `last` was read. Never step backwards.
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const distance = document.documentElement.scrollHeight - innerHeight;
      const target = Math.max(0, Math.min(end, (scrollY * end) / Math.max(1, distance)));
      const delta = target - position.current;
      // Keep DOM and camera on one timeline even with a stepped mouse wheel.
      const moving = !still && Math.abs(delta) > 0.001;
      const p = moving ? position.current + delta * (1 - Math.exp(-dt * 9)) : target;
      position.current = p;
      if (moving) frame = requestAnimationFrame(paint);
      const index = Math.round(p);
      if (!moving && index === heading.current) heading.current = null;
      setActive(index);
      const floor = Math.min(end - 1, Math.floor(p));
      const f = still ? index - floor : p - floor;
      const t = f * f * (3 - 2 * f);
      const x = stops[floor].x + (stops[floor + 1].x - stops[floor].x) * t;
      const chapter = stops[index].id;
      const strength = 1 - Math.abs((still ? index : p) - index) * 2;
      for (const id of ["about", "process", "lab"])
        root.style.setProperty("--" + id, String(chapter === id ? strength : 0));
      const intro = Math.max(0, 1 - (still ? index : p) * 2.25);
      root.style.setProperty("--x", x + "%");
      root.style.setProperty("--intro", String(intro));
      root.style.setProperty("--night", String(Math.sin((p / end) * Math.PI * 0.84)));
      root.style.setProperty("--progress", String((p + 1) / stops.length));
      chapters.forEach((chapter, i) => {
        const offset = (still ? index : p) - i - 1;
        chapter.style.opacity = String(Math.max(0, 1 - Math.abs(offset) * 2.25));
        chapter.style.transform = `translateY(${-offset * 22}%)`;
      });
      sceneRef.current?.update(p, still || Boolean(project));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function onResize() {
      if (matchMedia("(pointer: fine)").matches) {
        clearTimeout(settle);
        window.scrollTo({
          top: ((heading.current ?? Math.round(position.current)) * (document.documentElement.scrollHeight - innerHeight)) / end,
          behavior: "instant",
        });
      }
      schedule();
    }
    // Scrolling by hand takes over from the buttons and arrow keys.
    function takeOver() {
      heading.current = null;
      settleSoon.current();
    }
    function onKey(event: KeyboardEvent) {
      if (["Home", "End", "PageUp", "PageDown", "ArrowUp", "ArrowDown"].includes(event.key)) takeOver();
    }
    schedule();
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", takeOver, { passive: true });
    window.addEventListener("touchmove", takeOver, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", takeOver);
      window.removeEventListener("touchmove", takeOver);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [still, ready, project]);

  // The main site's star came along. It dives into the tube and the
  // computer wakes up wearing its smile.
  const guest = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.entry) return;
    const timers: number[] = [];
    const later = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    const open = () => {
      root.dataset.entry = "open";
      later(1100, () => delete root.dataset.entry);
    };
    if (!ready) {
      // No computer to dive into? Then just open the page.
      later(5000, open);
      return () => timers.forEach(clearTimeout);
    }
    root.dataset.entry = "dive";
    const star = guest.current!;
    // Only the star's middle has to meet the glass, wherever the layout put it.
    const glass = sceneRef.current?.glass() ?? { x: star.offsetLeft, y: star.offsetTop };
    const half = star.offsetWidth / 2;
    const dx = glass.x - star.offsetLeft - half,
      dy = glass.y - star.offsetTop - half;
    star.animate(
      [
        { transform: "rotate(12deg)", easing: "ease-in-out" },
        { transform: "translateY(4%) rotate(4deg) scale(1.13,.82)", offset: 0.42, easing: "cubic-bezier(.2,.6,.4,1)" },
        { transform: `translate(${dx / 2}px,-46%) rotate(150deg) scale(.86)`, offset: 0.7, easing: "cubic-bezier(.6,0,.9,.6)" },
        { transform: `translate(${dx}px,${dy}px) rotate(372deg) scale(.16)` },
      ],
      { duration: 1080, fill: "forwards" },
    );
    later(1040, () => {
      sceneRef.current?.greet("now");
      star.style.visibility = "hidden";
    });
    later(1420, open);
    return () => timers.forEach(clearTimeout);
  }, [ready]);

  useEffect(() => {
    sceneRef.current?.configure(settings);
  }, [settings, ready]);

  function openGallery(item: Project) {
    setProject(item);
    gallery.current?.showModal();
  }

  const climbOut = useCallback(() => {
    setDive("leaving");
    sound.current?.play("latch");
    sceneRef.current?.leave();
  }, []);

  const travel = useCallback(
    (index: number) => {
      heading.current = index;
      const top = ((document.documentElement.scrollHeight - innerHeight) * index) / end;
      window.scrollTo({ top, behavior: still ? "instant" : "smooth" });
      settleSoon.current();
    },
    [still],
  );
  const from = useCallback(() => heading.current ?? Math.round(position.current), []);

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        menu.current?.open ||
        gallery.current?.open
      )
        return;
      if (away) {
        if (event.key === "Escape") climbOut();
        return;
      }
      if (event.target instanceof HTMLInputElement) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      travel(Math.max(0, Math.min(end, from() + (event.key === "ArrowRight" ? 1 : -1))));
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [from, travel, away, climbOut]);

  useEffect(() => {
    sceneRef.current?.lights(lit);
  }, [lit, ready]);

  const play = (name: Effect) => sound.current?.play(name);

  async function fallIn() {
    const item = stops[active].project;
    if (away || !room) return;
    setHint("");
    setNote({ text: "" });
    setDive("falling");
    play(room === "wall" ? "latch" : "disk");
    // A world that can't load still has its screens.
    if (!(await sceneRef.current?.enter())) {
      setDive("out");
      if (item) openGallery(item);
    }
  }
  function flip() {
    play("click");
    setHint("");
    setLit(!lit);
  }
  function point(text: string, x: number, y: number) {
    setHint(text);
    if (text && hintBox.current) hintBox.current.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
  }

  // The stage outlives any one render, so it calls whatever is current.
  useEffect(() => {
    const labels: Record<Part, string> = {
      power: lit ? "Lights out" : "Lights on",
      aerial: "Twist to tune",
      disk: `Load ${stops[active].title}`,
      glass: room === "wall" ? "Draw on me" : "Fall in",
    };
    events.current = {
      onHover: (part, x, y) => point(part ? labels[part] : "", x, y),
      onPress: (part) => (part === "power" ? flip() : void fallIn()),
      onTune: (station, x, y) => {
        sound.current?.snow(station === null ? 1 : 0.12);
        point(station === null ? "kssshhh" : stops[station].title, x, y);
      },
      onTuned: (station) => {
        sound.current?.snow(0);
        setHint("");
        if (station !== null) visit(station);
      },
      onInside: (inside) => setDive(inside ? "in" : "out"),
      onPin: (pin) => {
        if (!pin) return setChange(null);
        if ("x" in pin) {
          const x = ((pin.x + 1) / 2) * innerWidth,
            y = ((1 - pin.y) / 2) * innerHeight;
          if (pinned.current) pinned.current.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
          return;
        }
        // Mount on the old value, then let the component roll to the new one.
        setChange({ value: pin.from, was: pin.from });
        window.setTimeout(() => setChange((now) => now && { value: pin.to, was: pin.from }), still ? 0 : 420);
      },
    };
  });

  // Hand focus across the glass and back again.
  const wasAway = useRef(false);
  useEffect(() => {
    if (dive === "in") stage.current?.querySelector<HTMLElement>(".inside .act")?.focus({ preventScroll: true });
    if (dive === "out" && wasAway.current)
      stage.current?.querySelector<HTMLElement>(".copy:not([inert]) [data-dive-in]")?.focus({ preventScroll: true });
    wasAway.current = away;
  }, [dive, away]);

  function visit(index: number) {
    menu.current?.close();
    travel(index);
  }
  /** Next and previous go round: after the last chapter comes the opening frame. */
  function step(by: 1 | -1) {
    travel((from() + by + stops.length) % stops.length);
  }
  function toggleAudio() {
    sound.current ??= createSound();
    sound.current.toggle(!audio);
    setAudio(!audio);
  }
  function toggleMotion() {
    try {
      localStorage.setItem("motion", paused ? "on" : "paused");
    } catch {}
    setPaused(!paused);
  }

  return (
    <main>
      <div
        className="studio"
        ref={stage}
        data-still={still}
        data-ready={ready}
        data-shift={settings.night ? "night" : "day"}
        data-step={settings.step}
        data-dive={dive}
        data-lights={lit ? "on" : "off"}
      >
        <div className="twilight" aria-hidden="true">
          <svg width="100%" height="100%" fill="#ffe9bc">
            {Array.from({ length: 108 }, (_, i) => (
              <circle
                key={i}
                cx={((i * i * 101 + 41 * i + 19) % 997) / 10 + "%"}
                cy={((i * i * 47 + 19 * i + 25) % 991) / 10 + "%"}
                r={0.45 + (i % 8) * 0.15}
                opacity={0.3 + (i % 5) * 0.14}
              />
            ))}
          </svg>
        </div>
        <div className="draft" aria-hidden="true" />
        <div className="lab-light" aria-hidden="true" />
        <div className="blackout" aria-hidden="true" />
        <header inert={away}>
          <Link
            className="brand"
            prefetch={false}
            href="/"
            onClick={markReturn}
            aria-label="Richabh, back to main site"
          >
            <svg aria-hidden="true" viewBox="0 0 40 40">
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} d="M17.3 1h5.4l-1 16h-3.4z" transform={`rotate(${i * 30} 20 20)`} />
              ))}
            </svg>
            Richabh
          </Link>
          <div className="time">
            <span />
            Lucknow, IN <time>{time}</time>
          </div>
          <div className="tools">
            {ready && (
              <button className="lamp" onClick={flip} aria-pressed={lit}>
                <span>
                  Lights <span aria-hidden="true">{lit ? "on" : "off"}</span>
                </span>
              </button>
            )}
            <button className="audio" onClick={toggleAudio} aria-pressed={audio}>
              <span className="wave" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <span>
                Sound <span aria-hidden="true">{audio ? "on" : "off"}</span>
              </span>
            </button>
            <button className="menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
              Menu <i />
            </button>
          </div>
        </header>
        <div className="splash" aria-hidden={active !== 0} inert={active !== 0 || away}>
          <h1>
            <span>After</span> <span>Hours</span>
          </h1>
          <svg className="rays" viewBox="0 0 70 56" aria-hidden="true">
            <path d="M54 25Q45 9 47 4M38 33Q18 15 14 18M29 48Q8 42 4 46" />
          </svg>
          <button className="drag" aria-label="Drag me! Turn the computer around" onClick={() => sceneRef.current?.spin()}>
            <svg viewBox="0 0 82 43" aria-hidden="true">
              <path d="M78 8Q35 54 6 14M6 14l2 18M6 14l18 3" />
            </svg>
            <i />
          </button>
        </div>
        <div className="machine" aria-hidden="true" ref={machine}>
          {stops[active].id === "lab" && <Contours petals={settings.petals} />}
          <div className="shadow" />
          <div className="poster" />
        </div>
        {/* Full screen, so the camera can fly out of the case's own box. */}
        <canvas ref={canvas} aria-hidden="true" />
        <div className="guest" ref={guest} aria-hidden="true">
          <svg viewBox="0 0 100 100" fill="#241407">
            <ellipse cx="43" cy="44" rx="3.25" ry="7.1" />
            <ellipse cx="58" cy="44" rx="3.25" ry="7.1" />
            <path d="M37 55 Q49 74 64 55" stroke="#241407" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          </svg>
        </div>
        <div className="machine" aria-hidden="true">
          <div
            className="handle"
            ref={handle}
            // The labels' font, fetched as the mouse gets near them. Touch never shows them.
            onPointerEnter={(event) => {
              if (event.pointerType === "touch") return;
              void document.fonts.load("600 1em " + getComputedStyle(event.currentTarget).getPropertyValue("--note"));
            }}
          />
        </div>
        {stops.slice(1).map(({ id, title, tag, text, href, action, project: item, x, world, wall }, i) => (
          <section
            key={id}
            data-scene={id}
            aria-hidden={hydrated && active !== i + 1}
            className={`copy ${x < 50 ? "right" : ""}`}
            inert={hydrated && (active !== i + 1 || away)}
            aria-label={title}
          >
            <div className="tag">{tag}</div>
            <h2>{title}</h2>
            {id === "about" || id === "process" ? (
              <p className="variants" aria-live="polite">
                {(id === "about" ? shifts : steps).map((line, n) => (
                  <span
                    key={line}
                    aria-hidden={hydrated ? n !== (id === "about" ? Number(settings.night) : settings.step) : undefined}
                  >
                    {line}
                  </span>
                ))}
              </p>
            ) : (
              <p>{text}</p>
            )}
            <div className="actions">
              <Controls id={id} settings={settings} onChange={setSettings} />
              {world && ready && (
                <button className="cta" data-dive-in onClick={fallIn}>
                  Fall in <Arrow angle={90} />
                </button>
              )}
              {item && (
                <button
                  className={world && ready ? "live" : "cta"}
                  aria-haspopup="dialog"
                  onClick={() => openGallery(item)}
                >
                  View screens <Arrow />
                </button>
              )}
              {item?.caseStudy && (
                <noscript>
                  <a className="live" href={item.caseStudy}>
                    Read the case study
                  </a>
                </noscript>
              )}
              {href && (
                <a className={item ? "live" : "cta"} href={href}>
                  {action} <Arrow angle={-45} />
                </a>
              )}
              {wall && ready && (
                <button className="live" data-dive-in onClick={fallIn}>
                  Draw me a face <Arrow />
                </button>
              )}
            </div>
          </section>
        ))}
        <span className="hint" ref={hintBox} aria-hidden="true" data-on={Boolean(hint)}>
          <b>{hint}</b>
        </span>
        {away && room && (
          <Inside
            world={room}
            title={stops[active].title}
            note={note}
            change={change}
            pinned={pinned}
            still={still}
            open={dive === "in"}
            onAct={(name) => sceneRef.current?.act(name)}
            onLeave={climbOut}
          />
        )}
        <footer inert={away}>
          <div className="credit">
            {site.legalName}
            <span>Creative Developer</span>
          </div>
          <button className="explore" onClick={() => step(1)}>
            <Arrow angle={active === end ? -90 : 90} />
            {active === end ? "Back to top" : active === 0 ? "Scroll to explore" : "Keep scrolling"}
          </button>
          <nav aria-label="Chapters">
            <span className="counter" aria-live="polite" aria-atomic="true">
              0{active + 1}
              <b />0{stops.length}
              <span className="sr">{stops[active].title}</span>
            </span>
            <button aria-label="Previous chapter" onClick={() => step(-1)}>
              <Arrow angle={180} />
            </button>
            <button aria-label="Next chapter" onClick={() => step(1)}>
              <Arrow />
            </button>
          </nav>
        </footer>
      </div>
      <div aria-hidden="true" className="track">
        {stops.map((s) => (
          <div key={s.title} />
        ))}
      </div>
      <dialog ref={menu} aria-label="Menu">
        <button className="menu close" onClick={() => menu.current?.close()}>
          Close <i />
        </button>
        {stops.map((stop, i) => (
          <button
            className="jump"
            key={stop.id}
            onClick={() => visit(i)}
            aria-current={active === i ? "step" : undefined}
          >
            <small>0{i + 1}</small>
            {stop.id === "about" ? "About" : stop.title}
          </button>
        ))}
        <div className="options">
          <Link href="/" prefetch={false} onClick={markReturn}>
            Main site ↗
          </Link>
          {ready && <button onClick={flip}>Lights {lit ? "off" : "on"}</button>}
          <button onClick={toggleMotion} disabled={reduced}>
            {reduced ? "Reduced motion" : paused ? "Resume motion" : "Pause motion"}
          </button>
        </div>
      </dialog>
      <dialog
        ref={gallery}
        className="gallery"
        aria-label="Project screens"
        data-still={still}
        onClose={() => setProject(undefined)}
      >
        <div className="gallery-heading">
          <h2>{project?.name}</h2>
          <button className="menu close" onClick={() => gallery.current?.close()}>
            Close <i />
          </button>
        </div>
        {project && (
          <ProjectGallery name={project.name} slug={project.slug} slides={galleries[project.slug]} featured />
        )}
      </dialog>
      <noscript>
        <style>{plain}</style>
        <Link className="fallback" href="/#work">
          Explore the projects on the main site ↗
        </Link>
      </noscript>
    </main>
  );
}
