import { useMemo } from "react";
import type { Settings } from "./chapters";

function Choice({
  label,
  items,
  index,
  select,
}: {
  label: string;
  items: string[];
  index: number;
  select: (index: number) => void;
}) {
  return (
    <div className="choices" role="group" aria-label={label}>
      {items.map((item, i) => (
        <button key={item} aria-pressed={index === i} onClick={() => select(i)}>
          {label === "Shift" && (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            >
              {i === 0 ? (
                <>
                  <circle cx="12" cy="12" r="5" />
                  <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" />
                </>
              ) : (
                <path d="M20.8 15A9.6 9.6 0 0 1 9 3.2 9.6 9.6 0 1 0 20.8 15Z" />
              )}
            </svg>
          )}
          {item}
        </button>
      ))}
    </div>
  );
}

export function Controls({
  id,
  settings,
  onChange,
}: {
  id: string;
  settings: Settings;
  onChange: (settings: Settings) => void;
}) {
  if (id === "about")
    return (
      <Choice
        label="Shift"
        items={["Day", "Night"]}
        index={Number(settings.night)}
        select={(i) => onChange({ ...settings, night: i === 1 })}
      />
    );
  if (id === "process")
    return (
      <Choice
        label="Build stage"
        items={["Sketch", "Assemble", "Polish"]}
        index={settings.step}
        select={(step) => onChange({ ...settings, step })}
      />
    );
  if (id === "lab")
    return (
      <label className="tuner">
        <span>
          Petals <output>{String(settings.petals).padStart(2, "0")}</output>
        </span>
        <input
          type="range"
          aria-label="Petals"
          min={3}
          max={12}
          value={settings.petals}
          onChange={(event) => onChange({ ...settings, petals: event.target.valueAsNumber })}
        />
      </label>
    );
  return null;
}

// A large contour plot behind the machine keeps the experiment playable
// even if a browser falls back to the still render.
export function Contours({ petals }: { petals: number }) {
  const paths = useMemo(
    () =>
      Array.from({ length: 15 }, (_, n) => {
        const step = (Math.PI * 2) / 288;
        return (
          Array.from({ length: 288 }, (_, i) => {
            const a = i * step;
            const radius = 147 + 1.35 * n + 36 * Math.sin(a * petals + n * 0.14);
            return (
              (i === 0 ? "M" : "L") +
              (Math.cos(a) * radius).toFixed(1) +
              " " +
              (Math.sin(a) * radius).toFixed(1)
            );
          }).join("") + "Z"
        );
      }),
    [petals],
  );
  return (
    <svg className="contours" viewBox="-220 -220 440 440" fill="none" stroke="currentColor" strokeWidth=".5">
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
