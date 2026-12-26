const format = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** An ISO date (2026-12-09) shown as "9 December 2026", still machine-readable. */
export function DateText({ date }: { date: string }) {
  return <time dateTime={date}>{format.format(new Date(date))}</time>;
}
