"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RETURN_KEY } from "@/lib/creative-entry";
import { CHAPTERS, formatStoryTime, railPosition } from "./story";

/**
 * What stays on screen all night (the "Re:" main story, 2.0): the mark, the story
 * clock beside the real time in Lucknow, sound and motion, the way home,
 * and the night rail with the sun as its marker.
 */
export function Frame({
  visible,
  storyMinutes,
  markRef,
  soundOn,
  onSound,
  paused,
  onMotion,
}: {
  visible: boolean;
  storyMinutes: number;
  markRef: React.RefObject<HTMLSpanElement | null>;
  soundOn: boolean;
  onSound: () => void;
  paused: boolean;
  onMotion: () => void;
}) {
  const lucknow = useLucknowTime();
  const sunAt = railPosition(storyMinutes);

  return (
    <div className="re-frame re-needs-js" data-visible={visible || undefined}>
      <a href="#top" className="re-mark re-mono" aria-label="Re: Rishabh, back to the top">
        <span className="re-mark-dot" aria-hidden="true" />
        <span ref={markRef} className="re-mark-text">
          Re: Rishabh
        </span>
      </a>

      <div className="re-controls">
        <div className="re-clock re-mono" title="Story time follows your scroll.">
          <span className="re-clock-story tabular-nums" aria-label={`Story time ${formatStoryTime(storyMinutes)}`}>
            {formatStoryTime(storyMinutes)}
          </span>
          <span className="re-clock-real tabular-nums">Lucknow now {lucknow}</span>
        </div>
        <button type="button" className="re-chip re-mono" aria-pressed={soundOn} onClick={onSound}>
          {soundOn ? "Sound on" : "Sound off"}
        </button>
        <button type="button" className="re-chip re-mono" onClick={onMotion}>
          {paused ? "Wake him up" : "Let him sleep"}
        </button>
        <DaylightLink />
      </div>

      <nav className="re-rail" aria-label="Tonight">
        <div className="re-rail-sky" aria-hidden="true" />
        <ol className="re-rail-ticks">
          {CHAPTERS.map((chapter, index) => (
            <li key={chapter.id} style={{ left: `${(index / (CHAPTERS.length - 1)) * 100}%` }}>
              {chapter.built ? (
                <a href={`#${chapter.id}`} className="re-tick re-mono">
                  <span className="re-tick-label">
                    {chapter.time} · {chapter.title}
                  </span>
                </a>
              ) : (
                <span className="re-tick re-tick-off re-mono" tabIndex={0}>
                  <span className="re-tick-label">
                    {chapter.time} · {chapter.title} · not built yet
                  </span>
                </span>
              )}
            </li>
          ))}
        </ol>
        <span className="re-rail-sun" aria-hidden="true" style={{ left: `${sunAt * 100}%` }} />
      </nav>
    </div>
  );
}

function useLucknowTime() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const tick = () => setNow(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/**
 * Home to the main site. It leaves a note so the main site skips its
 * loader: you're coming back, not arriving. Next does a full page load
 * here, since "/" has its own root layout.
 */
export function DaylightLink() {
  return (
    <Link
      href="/"
      prefetch={false}
      onClick={() => {
        try {
          sessionStorage.setItem(RETURN_KEY, "1");
        } catch {
          // The main site's loader just plays again.
        }
      }}
      className="re-chip re-chip-ink re-mono"
    >
      Back to daylight <span aria-hidden="true">↗</span>
    </Link>
  );
}
