"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * hh:mm:ss in a fixed time zone. The server renders a placeholder of
 * the same width; the real time appears on the client, so there is
 * no hydration mismatch. No live region: a ticking clock would be
 * read aloud every second.
 */
const formatters = new Map<string, Intl.DateTimeFormat>();
const latest = new Map<string, string>();

function format(timeZone: string) {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    formatters.set(timeZone, formatter);
  }
  const value = formatter.format(new Date());
  latest.set(timeZone, value);
  return value;
}

/** Cached between ticks so React sees a stable snapshot. */
function read(timeZone: string) {
  return latest.get(timeZone) ?? format(timeZone);
}

function subscribe(timeZone: string, onChange: () => void) {
  // Refresh now; React re-reads the snapshot after subscribing.
  format(timeZone);
  let timeout: ReturnType<typeof setTimeout>;
  const tick = () => {
    format(timeZone);
    onChange();
    timeout = setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  timeout = setTimeout(tick, 1000 - (Date.now() % 1000));
  return () => clearTimeout(timeout);
}

export function LiveClock({ timeZone, label }: { timeZone: string; label: string }) {
  const time = useSyncExternalStore(
    useCallback((onChange: () => void) => subscribe(timeZone, onChange), [timeZone]),
    () => read(timeZone),
    () => null,
  );

  return (
    <span className="font-mono tabular-nums">
      <span className={time ? undefined : "text-ink-muted"}>{time ?? "--:--:--"}</span> {label}
    </span>
  );
}
