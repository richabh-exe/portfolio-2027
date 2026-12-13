/**
 * The night's timetable. Scrolling is the clock: the top of the site is
 * 2:59 PM and the bottom is 6:00 AM (the "Re:" main story, Draft 2, 1.5).
 * Only the prologue and Chapter I's opening exist so far; the others are
 * listed so the rail can show the whole night honestly.
 */

export type Chapter = {
  id: string;
  /** Minutes after midnight on the story's clock (14:59 = 899). */
  at: number;
  time: string;
  title: string;
  version: string;
  built: boolean;
  /** Sky colour at this hour, for the night rail. */
  sky: string;
};

export const CHAPTERS: Chapter[] = [
  { id: "prologue", at: 899, time: "14:59", title: "The subject line", version: "Both names", built: true, sky: "#f4ecde" },
  { id: "reply", at: 900, time: "15:00", title: "Re:ply", version: "The Answerer", built: true, sky: "#efd9ae" },
  { id: "redial", at: 1260, time: "21:00", title: "Re:dial", version: "The Caller", built: false, sky: "#c8692a" },
  { id: "rebuild", at: 1500, time: "01:00", title: "Re:build", version: "The Builder", built: false, sky: "#1f2c4f" },
  { id: "relay", at: 1560, time: "02:00", title: "Re:lay", version: "The Commander", built: false, sky: "#141b36" },
  { id: "relearn", at: 1620, time: "03:00", title: "Re:learn", version: "The Student", built: false, sky: "#0f0f22" },
  { id: "recharge", at: 1680, time: "04:00", title: "Re:charge", version: "Off the clock", built: false, sky: "#1d1740" },
  { id: "review", at: 1740, time: "05:00", title: "Re:view", version: "The Stoic", built: false, sky: "#3a4a7a" },
  { id: "renew", at: 1800, time: "06:00", title: "Re:new", version: "The Next One", built: false, sky: "#f2c8a0" },
];

/** "03:00 PM" from minutes after midnight (wraps past 24:00). */
export function formatStoryTime(minutes: number) {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const suffix = h24 < 12 ? "AM" : "PM";
  return `${String(h12).padStart(2, "0")}:${String(m % 60).padStart(2, "0")} ${suffix}`;
}

/** Where a story time sits on the rail, 0 to 1, with chapters evenly spaced. */
export function railPosition(minutes: number) {
  const last = CHAPTERS.length - 1;
  for (let i = 0; i < last; i++) {
    const a = CHAPTERS[i].at;
    const b = CHAPTERS[i + 1].at;
    if (minutes <= b) {
      const t = Math.min(1, Math.max(0, (minutes - a) / (b - a)));
      return (i + t) / last;
    }
  }
  return 1;
}

/** Chapter I's opening, beat by beat (the "Re:" main story, 1.7). */
export const REPLY_BEATS = [
  { at: 900, lines: ["3:00 PM in Lucknow. 4:30 AM in New York."] },
  {
    at: 912,
    lines: [
      "The city is loud with afternoon. A pressure horn two streets over. A kite caught on a cable, refusing to come down.",
    ],
  },
  {
    at: 930,
    lines: [
      "He opens the laptop. On the other side of the planet, a county is still asleep, having written two hundred pages about what it needs.",
    ],
  },
  { at: 948, lines: ["Nurses by spring.", "A data team for a migration.", "Somebody who can start on Monday."], kind: "asks" as const },
  { at: 966, lines: ["His job is to answer."], kind: "big" as const },
  {
    at: 984,
    lines: [
      "Not the question he wishes they’d asked. The one they did. Every requirement found, every form signed, every page inside the limit.",
    ],
  },
  {
    at: 1004,
    lines: ["Forty-five, fifty times a year. More than ten of those answers have come back as signed contracts."],
  },
];
