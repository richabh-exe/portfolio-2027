"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Prologue · 14:59 · the subject line. It is the loader.
 *
 * Two ways in, one story:
 *  - From the main site, the orange dot has already flown into place as
 *    the sun (lib/creative-entry.ts), so the email field simply draws in.
 *  - A direct visit has no dot yet: the field's underline draws across the
 *    paper like a horizon, and the sun rises off its left end into place.
 *
 * Then "Re: " types itself in front of the name while the page loads (the
 * percentage is real), the s becomes a c, the change shows as a diff, four
 * lines of narration arrive, the c goes back to an s (it's still daytime),
 * the line docks into the corner as the mark, and the paper parts.
 */

export type PrologueProps = {
  entry: "main" | "direct";
  /** Real loading progress, 0 to 1. */
  progress: number;
  /** Reduced motion or "Let him sleep": no movement, only fades. */
  still: boolean;
  sunRef: React.RefObject<HTMLSpanElement | null>;
  /** Where the corner mark sits, to dock into. */
  markRef: React.RefObject<HTMLElement | null>;
  /** Screen position of the sun in the 3D window, once the scene exists. */
  getSceneSun: () => { x: number; y: number } | null;
  onDocked: () => void;
  onDone: () => void;
};

const NAME = "Rishabh";
const LINES = [
  "Two names, one letter apart.",
  "Rishabh is the name on his payslip, and the one his mother calls across the house.",
  "Richabh is the name on everything he has built for himself.",
  "Tonight you’ll meet both of them. And a few more.",
];

type Stage = "field" | "typing" | "select" | "diff" | "lines" | "revert" | "dock" | "part" | "gone";

export function Prologue(props: PrologueProps) {
  const { entry, progress, still } = props;
  const [stage, setStage] = useState<Stage>("field");
  const [prefix, setPrefix] = useState(0); // how much of "Re: " is typed
  const [name, setName] = useState(NAME);
  const [selected, setSelected] = useState(false);
  const [lines, setLines] = useState(0);
  const [canSkip, setCanSkip] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLParagraphElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLSpanElement>(null);

  const progressRef = useRef(progress);
  const propsRef = useRef(props);
  const skipRef = useRef<() => void>(() => {});
  // The running sequence reads the latest values through these refs.
  useEffect(() => {
    progressRef.current = progress;
    propsRef.current = props;
  });

  // The prologue is up: the server-rendered paper cover can step aside.
  useEffect(() => {
    document.documentElement.dataset.prologue = "1";
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let skipping = false;
    let docking = false;

    const sleep = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const id = window.setTimeout(resolve, skipping ? 0 : ms);
        signal.addEventListener("abort", () => {
          window.clearTimeout(id);
          reject(new DOMException("aborted", "AbortError"));
        });
      });
    const loaded = async () => {
      while (progressRef.current < 1) await sleep(60);
    };

    async function arrive() {
      const rule = ruleRef.current;
      const sun = propsRef.current.sunRef.current;
      if (still) return;
      rule?.animate([{ scale: "0 1" }, { scale: "1 1" }], {
        duration: 520,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "backwards",
      });
      if (entry === "direct" && sun && rule) {
        // Sunrise: off the left end of the horizon, up an arc into place.
        const r = rule.getBoundingClientRect();
        const s = sun.getBoundingClientRect();
        const dx = r.left - (s.left + s.width / 2);
        const dy = r.top - (s.top + s.height / 2);
        sun.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0, offset: 0 },
            { transform: `translate(${dx * 0.62}px, ${dy * 0.18}px) scale(0.7)`, opacity: 1, offset: 0.45 },
            { transform: "translate(0, 0) scale(1)", opacity: 1, offset: 1 },
          ],
          { duration: 1150, delay: 380, easing: "cubic-bezier(0.33, 1, 0.68, 1)", fill: "backwards" },
        );
        await sleep(1300);
      } else {
        await sleep(450);
      }
    }

    async function run() {
      try {
        await arrive();
        setStage("typing");
        const typeGap = still ? 0 : 140;
        for (let i = 1; i <= 4; i++) {
          await sleep(typeGap + (i === 1 ? 240 : 0));
          setPrefix(i);
        }
        const typedAt = performance.now();
        await loaded();
        setCanSkip(true);
        if (!still) await sleep(Math.max(0, 900 - (performance.now() - typedAt)));

        // The s becomes a c.
        setStage("select");
        if (!still) {
          await sleep(260);
          setSelected(true);
          await sleep(340);
        }
        setSelected(false);
        setName("Richabh");
        await sleep(still ? 0 : 300);

        setStage("diff");
        await sleep(still ? 1200 : 1500);

        setStage("lines");
        if (still) {
          setLines(LINES.length);
          await sleep(4200);
        } else {
          for (let i = 1; i <= LINES.length; i++) {
            setLines(i);
            await sleep(i === LINES.length ? 1900 : 1400);
          }
        }
        await finish();
      } catch (error) {
        if ((error as DOMException)?.name !== "AbortError") throw error;
      }
    }

    async function finish() {
      // It's still the afternoon: the payslip name stands until 1 AM.
      setStage("revert");
      if (!still && !skipping) {
        await sleep(380);
        setSelected(true);
        await sleep(320);
      }
      setSelected(false);
      setName(NAME);
      await sleep(still ? 0 : 260);
      await dock();
      await part();
    }

    async function dock() {
      docking = true;
      setStage("dock");
      const line = lineRef.current;
      const mark = propsRef.current.markRef.current;
      if (line && mark && !still) {
        const a = line.getBoundingClientRect();
        const b = mark.getBoundingClientRect();
        const scale = b.height / a.height;
        await line.animate(
          [
            { transform: "translate(0, 0) scale(1)", opacity: 1 },
            {
              transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${scale})`,
              opacity: 1,
            },
          ],
          { duration: skipping ? 420 : 760, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" },
        ).finished;
      }
      propsRef.current.onDocked();
    }

    async function part() {
      setStage("part");
      const left = leftRef.current;
      const right = rightRef.current;
      const sun = propsRef.current.sunRef.current;
      const duration = still ? 400 : skipping ? 700 : 1000;
      const target = propsRef.current.getSceneSun();

      if (still) {
        await rootRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration, fill: "forwards" }).finished;
      } else {
        const easing = "cubic-bezier(0.65, 0, 0.35, 1)";
        if (sun && target) {
          const s = sun.getBoundingClientRect();
          sun.animate(
            [
              { transform: "translate(0, 0) scale(1)" },
              {
                transform: `translate(${target.x - (s.left + s.width / 2)}px, ${target.y - (s.top + s.height / 2)}px) scale(0.72)`,
              },
            ],
            { duration: duration + 200, easing, fill: "forwards" },
          );
        }
        await Promise.all([
          left?.animate([{ transform: "translateX(0)" }, { transform: "translateX(-101%)" }], {
            duration,
            easing,
            fill: "forwards",
          }).finished,
          right?.animate([{ transform: "translateX(0)" }, { transform: "translateX(101%)" }], {
            duration,
            easing,
            fill: "forwards",
          }).finished,
        ]);
      }
      setStage("gone");
      propsRef.current.onDone();
    }

    skipRef.current = () => {
      if (skipping || docking || progressRef.current < 1) return;
      skipping = true;
      controller.abort();
      // Jump to the end: the payslip name, docked, and the paper parting.
      void (async () => {
        setSelected(false);
        setName(NAME);
        setPrefix(4);
        await dock();
        await part();
      })();
    };

    void run();
    return () => controller.abort();
  }, [entry, still]);

  // Any key, click, wheel or touch skips once loading has finished.
  useEffect(() => {
    if (!canSkip) return;
    const skip = () => skipRef.current();
    const events = ["keydown", "pointerdown", "wheel", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, skip));
  }, [canSkip]);

  if (stage === "gone") return null;

  const typed = "Re: ".slice(0, prefix);
  const showDiff = stage === "diff";
  const showLines = stage === "lines";
  const percent = Math.round(Math.min(1, progress) * 100);

  return (
    <div ref={rootRef} className="re-prologue re-needs-js" data-stage={stage} aria-hidden="true">
      <div ref={leftRef} className="re-prologue-half re-prologue-left" />
      <div ref={rightRef} className="re-prologue-half re-prologue-right" />

      <div className="re-prologue-stage">
        <p ref={lineRef} className="re-subject re-mono">
          <span className="re-subject-label">Subject:</span>
          <span className="re-subject-value">
            <span className="re-subject-re">{typed}</span>
            {[...name].map((ch, i) => (
              <span key={i} className={selected && i === 2 ? "re-sel" : undefined}>
                {ch}
              </span>
            ))}
            {stage !== "dock" && <span className="re-caret" />}
          </span>
          <span ref={ruleRef} className="re-subject-rule" />
        </p>

        <div className="re-prologue-under">
          {stage === "typing" && (
            <p className="re-sending re-mono">
              Sending… <span className="tabular-nums">{String(percent).padStart(2, "0")}%</span>
            </p>
          )}
          {showDiff && (
            <pre className="re-diff re-mono">
              <span className="re-diff-del">− Rishabh</span>
              {"\n"}
              <span className="re-diff-add">+ Richabh</span>
            </pre>
          )}
          {showLines && (
            <div className="re-lines">
              {LINES.slice(0, lines).map((line) => (
                <p key={line} className="re-line">
                  {line}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      {canSkip && (stage === "diff" || stage === "lines") && (
        <p className="re-skip re-mono">
          <span className="re-skip-keys">Press any key to skip</span>
          <span className="re-skip-touch">Tap to skip</span>
        </p>
      )}
    </div>
  );
}
