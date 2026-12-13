import { facts, hero, site } from "@/lib/content";
import { LiveClock } from "./live-clock";
import { RoleRotator } from "./role-rotator";

export function Facts() {
  return (
    <div className="hero-notes">
      <RoleRotator label={hero.rolesLabel} roles={hero.roles} />
      <div>
        <p className="label text-ink-muted">{facts.clock}</p>
        <div className="place-time">
          <span>
            {site.location.city}, {site.location.country}
          </span>
          <LiveClock timeZone={site.location.timeZone} label={site.location.timeZoneLabel} />
        </div>
      </div>
      <div>
        <p className="label text-ink-muted">{facts.now}</p>
        <p>{facts.current}</p>
      </div>
    </div>
  );
}
