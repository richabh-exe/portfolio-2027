import { facts, site } from "@/lib/content";
import { LiveClock } from "./live-clock";

/** Mono label / value pairs, ruled like a spec sheet. */
export function Facts() {
  return (
    <dl className="border-t-[1.5px] border-ink">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="grid grid-cols-[6.5rem_1fr] items-baseline gap-x-4 border-b border-line py-4 md:grid-cols-12 md:gap-x-8 md:py-5"
        >
          <dt className="label text-ink-muted md:col-span-3">{fact.label}</dt>
          <dd className="text-[1.0625rem] leading-snug tracking-[-0.01em] md:col-span-9 md:text-lg">
            {fact.kind === "clock" ? (
              <LiveClock
                timeZone={site.location.timeZone}
                label={site.location.timeZoneLabel}
              />
            ) : (
              fact.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
