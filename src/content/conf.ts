/* Derived facts about this year's conference, computed at build time from site.ts (+ the Sheet). */
import { rlc, site, TODAY } from "./site";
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
  const upcoming = !!(iso && end && end.getTime() > TODAY);
  const d = upcoming && iso ? new Date(iso) : null;
  const dateText = d ? d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: TZ }) : null;
  const timeText = d && rlc.startTime ? `${rlc.startTime} CT` : null;
  const us = rlc.hostedByUs;
  /** false until the host school for this year is announced (sentences then say so instead of naming one) */
  const known = us || !!rlc.hostSchool.trim();
  const hostSchool = us ? site.school : known ? rlc.hostSchool : "To be announced";
  const hostCity = us ? "Pewaukee" : rlc.hostCity || "Region 7";
  const mapsUrl = us ? site.mapsUrl : known ? `https://www.openstreetmap.org/search?query=${encodeURIComponent(`${rlc.hostSchool} ${rlc.hostCity} Wisconsin`)}` : "";
  const tracks = rlc.tracks.length ? rlc.tracks : us ? rlc.ourWorkshops.tracks : [];
  return {
    us, known, hostSchool, hostCity, mapsUrl, upcoming,
    /** for sentences: "Menomonee Falls High School in Menomonee Falls" / "a Region 7 school (host to be announced)" */
    at: us ? site.school : known ? `${rlc.hostSchool}${rlc.hostCity ? ` in ${rlc.hostCity}` : ""}` : "a Region 7 school (host to be announced)",
    /** "Menomonee Falls High School" / "the host school" */
    the: known ? hostSchool : "the host school",
    hostedBy: us ? "Hosted by Pewaukee FBLA" : known ? `Hosted by ${rlc.hostSchool}` : "Host to be announced",
    /** ISO end-of-day, for the browser to hide the date once it has passed. */
    until: end && upcoming ? end.toISOString() : "",
    dateText, timeText,
    dateOr: (fallback: string) => dateText ?? fallback,
    hostLine: us ? `Hosted by Pewaukee FBLA at ${site.school}` : known ? `Hosted by ${rlc.hostSchool}${rlc.hostCity ? ` in ${rlc.hostCity}` : ""}` : "Host school to be announced",
    tracks,
    workshopCount: tracks.reduce((n, t) => n + t.items.length, 0),
    lastOurs: rlc.ourWorkshops,
  };
}
