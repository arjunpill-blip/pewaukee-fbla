/* Derived facts about this year's conference, computed at build time from site.ts (+ the Sheet). */
import { rlc, site } from "./site";
import { central, parseTime, TZ } from "./time";

/** ISO timestamp for the start, in Central time (8:00 AM when no start time is set). */
function startIso(): string | null {
  const [h, m] = parseTime(rlc.startTime || "") ?? [8, 0];
  const ms = central(rlc.date, h, m);
  return ms == null ? null : new Date(ms).toISOString();
}

export function conf() {
  const iso = startIso();
  const end = iso ? new Date(new Date(iso).getTime() + 18 * 36e5) : null; // the day is over by the evening
  const upcoming = !!(iso && end && end.getTime() > Date.now());
  const d = upcoming && iso ? new Date(iso) : null;
  const dateText = d ? d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: TZ }) : null;
  const timeText = d && rlc.startTime ? `${rlc.startTime} CT` : null;
  const us = rlc.hostedByUs;
  const hostSchool = us ? site.school : rlc.hostSchool;
  const hostCity = us ? "Pewaukee" : rlc.hostCity;
  const mapsUrl = us ? site.mapsUrl : `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${rlc.hostSchool} ${rlc.hostCity} Wisconsin`)}`;
  const tracks = rlc.tracks.length ? rlc.tracks : us ? rlc.ourWorkshops.tracks : [];
  return {
    us, hostSchool, hostCity, mapsUrl, upcoming,
    /** ISO end-of-day, for the browser to hide the date once it has passed. */
    until: end && upcoming ? end.toISOString() : "",
    dateText, timeText,
    dateOr: (fallback: string) => dateText ?? fallback,
    hostLine: us ? `Hosted by Pewaukee FBLA at ${site.school}` : `Hosted by ${rlc.hostSchool} in ${rlc.hostCity}`,
    tracks,
    workshopCount: tracks.reduce((n, t) => n + t.items.length, 0),
    lastOurs: rlc.ourWorkshops,
  };
}
