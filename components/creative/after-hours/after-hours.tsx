"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ProjectGallery } from "@/components/work/project-gallery";
import { galleries } from "@/lib/project-galleries";
import { site, type Project } from "@/lib/content";
import { defaults, end, shifts, steps, stops } from "./chapters";
import { Controls, Contours } from "./controls";
import { ENTRY_KEY, ENTRY_MAX_AGE_MS, RETURN_KEY } from "@/lib/creative-entry";
import type { Stage } from "./stage";
import { createSound } from "./sound";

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

function markReturn() {
  try {
    sessionStorage.setItem(RETURN_KEY, "1");
  } catch {}
}

export function AfterHours() {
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
  const [time, setTime] = useState("");
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const still = paused || reduced;
  const sceneRef = useRef<Stage | undefined>(undefined);
  const position = useRef(0);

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
        const entry = sessionStorage.getItem(ENTRY_KEY);
        sessionStorage.removeItem(ENTRY_KEY);
        if (entry && !media.matches && localStorage.getItem("motion") !== "paused") {
          const note = JSON.parse(entry);
          if (note.from === "main" && Date.now() - note.at < ENTRY_MAX_AGE_MS) {
            stage.current?.animate(
              [{ clipPath: "circle(0% at 16% 20%)" }, { clipPath: "circle(120% at 16% 20%)" }],
              { duration: 760, easing: "cubic-bezier(.16,.8,.3,1)" },
            );
          }
        }
      } catch {}
    });
    media.addEventListener("change", sync);
    const surface = canvas.current!,
      control = handle.current!;
    let scene: Stage | undefined;
    const lost = (event: Event) => {
      event.preventDefault();
      setReady(false);
    };
    const restored = () => setReady(true);
    surface.addEventListener("webglcontextlost", lost);
    surface.addEventListener("webglcontextrestored", restored);
    import("./stage")
      .then(({ createStage }) => {
        if (cancelled) return;
        scene = createStage(surface, control);
        sceneRef.current = scene;
        setReady(true);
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
      if (!matchMedia("(pointer: fine)").matches) return;
      clearTimeout(settle);
      // Native mandatory snapping can discard a small wheel notch. Let
      // continuous gestures scrub freely and settle only once they stop.
      settle = window.setTimeout(() => {
        const step = (document.documentElement.scrollHeight - innerHeight) / end;
        const current = scrollY / step;
        const distance = current - anchor;
        anchor =
          Math.abs(distance) > 0.06 && Math.abs(distance) < 0.5
            ? anchor + Math.sign(distance)
            : Math.round(current);
        anchor = Math.max(0, Math.min(end, anchor));
        if (Math.abs(current - anchor) * step > 1) {
          window.scrollTo({ top: anchor * step, behavior: still ? "instant" : "smooth" });
        }
      }, 180);
    }
    let frame = 0,
      last = performance.now();
    function paint(now: number) {
      frame = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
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
          top: (Math.round(position.current) * (document.documentElement.scrollHeight - innerHeight)) / end,
          behavior: "instant",
        });
      }
      schedule();
    }
    schedule();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [still, ready, project]);

  useEffect(() => {
    sceneRef.current?.configure(settings);
  }, [settings, ready]);

  function openGallery(item: Project) {
    setProject(item);
    gallery.current?.showModal();
  }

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
      if (event.target instanceof HTMLInputElement) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const target = Math.max(0, Math.min(end, active + (event.key === "ArrowRight" ? 1 : -1)));
      window.scrollTo({
        top: ((document.documentElement.scrollHeight - innerHeight) * target) / end,
        behavior: still ? "instant" : "smooth",
      });
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [active, still]);

  function visit(index: number) {
    menu.current?.close();
    const top = ((document.documentElement.scrollHeight - innerHeight) * index) / end;
    window.scrollTo({ top, behavior: still ? "instant" : "smooth" });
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
        <header>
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
            <button className="audio" onClick={toggleAudio} aria-pressed={audio} aria-label="Ambient sound">
              <span className="wave" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
              <span>Sound {audio ? "on" : "off"}</span>
            </button>
            <button className="menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
              Menu <i />
            </button>
          </div>
        </header>
        <div className="splash" aria-hidden={active !== 0}>
          <h1>
            <span>After</span> <span>Hours</span>
          </h1>
          <svg className="rays" viewBox="0 0 70 56" aria-hidden="true">
            <path d="M54 25Q45 9 47 4M38 33Q18 15 14 18M29 48Q8 42 4 46" />
          </svg>
          <div className="drag" aria-hidden="true">
            <svg viewBox="0 0 82 43">
              <path d="M78 8Q35 54 6 14M6 14l2 18M6 14l18 3" />
            </svg>
            Drag me!
          </div>
        </div>
        <div className="machine" aria-hidden="true">
          {stops[active].id === "lab" && <Contours petals={settings.petals} />}
          <div className="shadow" />
          <div className="poster" />
          <canvas ref={canvas} />
          <div className="handle" ref={handle} />
        </div>
        {stops.slice(1).map(({ id, title, tag, text, href, action, project: item, x }, i) => (
          <section
            key={id}
            data-scene={id}
            aria-hidden={active !== i + 1}
            className={`copy ${x < 50 ? "right" : ""}`}
            inert={active !== i + 1}
            aria-label={title}
          >
            <div className="tag">{tag}</div>
            <h2>{title}</h2>
            {id === "about" || id === "process" ? (
              <p className="variants" aria-live="polite">
                {(id === "about" ? shifts : steps).map((line, n) => (
                  <span
                    key={line}
                    aria-hidden={n !== (id === "about" ? Number(settings.night) : settings.step)}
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
              {item && (
                <button className="cta" aria-haspopup="dialog" onClick={() => openGallery(item)}>
                  View screens <Arrow />
                </button>
              )}
              {href && (
                <a className={item ? "live" : "cta"} href={href}>
                  {action} <Arrow angle={-45} />
                </a>
              )}
            </div>
          </section>
        ))}
        <footer>
          <div className="credit">
            {site.legalName}
            <span>Creative Developer</span>
          </div>
          <button className="explore" onClick={() => visit(active === end ? 0 : active + 1)}>
            <Arrow angle={active === end ? -90 : 90} />
            {active === end ? "Back to top" : active === 0 ? "Scroll to explore" : "Keep scrolling"}
          </button>
          <nav aria-label="Chapters">
            <span className="counter" aria-live="polite" aria-atomic="true">
              0{active + 1}
              <b />0{stops.length}
              <span className="sr">{stops[active].title}</span>
            </span>
            <button aria-label="Previous chapter" onClick={() => visit(active === 0 ? end : active - 1)}>
              <Arrow angle={180} />
            </button>
            <button aria-label="Next chapter" onClick={() => visit(active === end ? 0 : active + 1)}>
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
        <style>{".track,.tools,.time,footer{display:none}"}</style>
        <Link className="fallback" href="/#work">
          Explore the projects on the main site ↗
        </Link>
      </noscript>
    </main>
  );
}
