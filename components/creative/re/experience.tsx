"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DaylightLink, Frame } from "./frame";
import { Prologue } from "./prologue";
import { createAfternoon, type Ambience } from "./sound";
import { REPLY_BEATS } from "./story";
import type { RoomScene } from "./scene/room";

/**
 * Re: from the first frame to the end of Chapter I's opening.
 *
 * The words are real HTML in reading order, so the story reads without
 * JavaScript, without WebGL and to a screen reader. The room is a WebGL
 * canvas behind them, loaded after the page is up; the prologue is the
 * loader and shows its real progress.
 */
export function Experience() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sunRef = useRef<HTMLSpanElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const replyRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<RoomScene | null>(null);
  const soundRef = useRef<Ambience | null>(null);

  const arrival = useArrival();
  const entry = arrival?.entry ?? null;
  const still = arrival ? arrival.reduce || arrival.paused : false;
  const [pausedChoice, setPausedChoice] = useState<boolean | null>(null);
  const paused = pausedChoice ?? arrival?.paused ?? false;
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"prologue" | "docked" | "live">("prologue");
  const [webgl, setWebgl] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [storyMinutes, setStoryMinutes] = useState(899);
  const [beat, setBeat] = useState(-1);

  // The story starts at the top, every time.
  useEffect(() => {
    document.documentElement.dataset.phase = "prologue";
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  // The room loads behind the paper while the subject line types.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || entry === null) return;
    let disposed = false;
    let fonts = 0;
    let room = 0;
    const report = () => setProgress(Math.min(1, fonts * 0.1 + room * 0.9));

    document.fonts.ready.then(() => {
      fonts = 1;
      report();
    });

    // ?flat skips WebGL, to check the fallback on any machine.
    const forceFlat = new URLSearchParams(window.location.search).has("flat");

    import("./scene/room")
      .then(({ createRoom }) => {
        if (forceFlat) throw new Error("?flat: WebGL skipped on purpose");
        return createRoom(canvas, {
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          paused: document.documentElement.dataset.motion === "paused",
          onProgress: (p) => {
            room = p;
            report();
          },
        });
      })
      .then((scene) => {
        if (disposed) return scene.dispose();
        sceneRef.current = scene;
        document.documentElement.dataset.room = "ready";
        // If the loader gave up waiting, the curtain has already opened:
        // bring the sun in now that there's a sky to put it in.
        if (document.documentElement.dataset.phase === "live") scene.revealSun();
        room = 1;
        report();
      })
      .catch((error) => {
        console.warn("Re: the room couldn't start, so the page stays flat.", error);
        if (disposed) return;
        document.documentElement.dataset.room = "flat";
        setWebgl(false);
        room = 1;
        report();
      });

    // The loader never waits forever: after 8 s the page opens regardless.
    const failsafe = window.setTimeout(() => {
      room = 1;
      fonts = 1;
      report();
    }, 8000);

    return () => {
      disposed = true;
      window.clearTimeout(failsafe);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [entry]);

  // Scroll is the clock.
  useEffect(() => {
    if (phase === "prologue") return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const reply = replyRef.current;
      if (!reply) return;
      const rect = reply.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const t = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
      const first = REPLY_BEATS[0].at;
      const last = REPLY_BEATS[REPLY_BEATS.length - 1].at + 16;
      const minutes = first + (last - first) * t;
      setStoryMinutes(minutes);
      const index = Math.min(REPLY_BEATS.length - 1, Math.floor(t * REPLY_BEATS.length));
      // Past the chapter, its words step aside for what comes next.
      setBeat(rect.bottom < window.innerHeight * 0.55 ? -1 : index);
      sceneRef.current?.setStory(minutes, index, t);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [phase]);

  // The camera leans toward the pointer, like a heavy camera on a tripod.
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      sceneRef.current?.setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => () => soundRef.current?.dispose(), []);

  const toggleSound = useCallback(() => {
    soundRef.current ??= createAfternoon();
    setSoundOn((on) => {
      if (on) soundRef.current?.stop();
      else soundRef.current?.start();
      return !on;
    });
  }, []);

  const toggleMotion = useCallback(() => {
    const next = !paused;
    document.documentElement.dataset.motion = next ? "paused" : "on";
    try {
      localStorage.setItem("motion", next ? "paused" : "on");
    } catch {
      // The switch still works for this visit.
    }
    sceneRef.current?.setPaused(next || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setPausedChoice(next);
  }, [paused]);

  const onDocked = useCallback(() => setPhase("docked"), []);
  const onDone = useCallback(() => {
    document.documentElement.dataset.phase = "live";
    sceneRef.current?.revealSun();
    sunRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" });
    setPhase("live");
  }, []);

  const getSceneSun = useCallback(() => sceneRef.current?.sunScreenPosition() ?? null, []);

  return (
    <div id="top" className="re-root" data-webgl={webgl || undefined} data-beat={beat}>
      <canvas ref={canvasRef} className="re-canvas re-needs-js" aria-hidden="true" />
      {!webgl && <div className="re-flat" aria-hidden="true" />}
      {/* Paper over everything until the prologue takes over, so nothing
          flashes between the first paint and the loader mounting. */}
      <div className="re-cover" aria-hidden="true" />
      <div className="re-grain" aria-hidden="true" />
      <span ref={sunRef} className="re-sun re-needs-js" aria-hidden="true" />

      <Frame
        visible={phase !== "prologue"}
        storyMinutes={storyMinutes}
        markRef={markRef}
        soundOn={soundOn}
        onSound={toggleSound}
        paused={paused}
        onMotion={toggleMotion}
      />

      {entry && phase !== "live" && (
        <Prologue
          entry={entry}
          progress={progress}
          still={still}
          sunRef={sunRef}
          markRef={markRef}
          getSceneSun={getSceneSun}
          onDocked={onDocked}
          onDone={onDone}
        />
      )}

      <main id="main" className="re-main">
        <section id="prologue" className="re-prologue-text" aria-label="Prologue, 2:59 PM">
          <h1 className="re-mono">Subject: Re: Rishabh</h1>
          <p>Two names, one letter apart.</p>
          <p>Rishabh is the name on his payslip, and the one his mother calls across the house.</p>
          <p>Richabh is the name on everything he has built for himself.</p>
          <p>Tonight you’ll meet both of them. And a few more.</p>
        </section>

        <section id="reply" ref={replyRef} className="re-reply" aria-labelledby="reply-title">
          {REPLY_BEATS.map((b, index) => (
            <article
              key={b.at}
              className="re-beat"
              data-kind={b.kind ?? "text"}
              data-active={index === beat || undefined}
            >
              {index === 0 && <TwoClocks />}
              <div className="re-beat-copy">
                {index === 0 && (
                  <h2 id="reply-title" className="re-chapter-title">
                    <span className="re-mono re-chapter-kicker">Chapter I · 15:00</span>
                    <span>
                      Re:ply<span className="re-chapter-sub"> · The Answerer</span>
                    </span>
                  </h2>
                )}
                {b.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </article>
          ))}
        </section>

        <section className="re-continued" aria-label="To be continued">
          <p className="re-mono re-chapter-kicker">21:00 · Re:dial</p>
          <p className="re-continued-line">The streetlights come on soon. That part of the night isn’t built yet.</p>
          <DaylightLink />
        </section>
      </main>
    </div>
  );
}

/**
 * How the visitor arrived, read from what the pre-paint script in the
 * layout wrote on <html>. Null while the server renders and during
 * hydration, so the server's HTML and the first client render agree.
 */
type Arrival = { entry: "main" | "direct"; paused: boolean; reduce: boolean };
let arrivalKey = "";
let arrivalValue: Arrival | null = null;
function readArrival(): Arrival | null {
  const html = document.documentElement;
  const entry = html.dataset.entry === "main" ? "main" : "direct";
  const paused = html.dataset.motion === "paused";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const key = `${entry}|${paused}|${reduce}`;
  if (key !== arrivalKey) {
    arrivalKey = key;
    arrivalValue = { entry, paused, reduce };
  }
  return arrivalValue;
}
const noSubscribe = () => () => {};
function useArrival() {
  return useSyncExternalStore(noSubscribe, readArrival, () => null);
}

/** 3:00 PM in Lucknow, lit. 4:30 AM in New York, dark. */
function TwoClocks() {
  return (
    <div className="re-clocks" aria-hidden="true">
      <Dial label="Lucknow" hours={15} minutes={0} />
      <Dial label="New York" hours={4} minutes={30} dark />
    </div>
  );
}

function Dial({ label, hours, minutes, dark }: { label: string; hours: number; minutes: number; dark?: boolean }) {
  const hourAngle = ((hours % 12) + minutes / 60) * 30;
  const minuteAngle = minutes * 6;
  return (
    <figure className="re-dial" data-dark={dark || undefined}>
      <svg viewBox="0 0 100 100" className="re-dial-face">
        <circle cx="50" cy="50" r="46" className="re-dial-ring" />
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="50"
            y1="9"
            x2="50"
            y2={i % 3 === 0 ? "16" : "13"}
            transform={`rotate(${i * 30} 50 50)`}
            className="re-dial-tick"
          />
        ))}
        <line x1="50" y1="50" x2="50" y2="28" transform={`rotate(${hourAngle} 50 50)`} className="re-dial-hand" />
        <line x1="50" y1="50" x2="50" y2="18" transform={`rotate(${minuteAngle} 50 50)`} className="re-dial-hand re-dial-min" />
        <circle cx="50" cy="50" r="2.6" className="re-dial-pin" />
      </svg>
      <figcaption className="re-mono">{label}</figcaption>
    </figure>
  );
}
