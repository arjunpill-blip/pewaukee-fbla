/* The FBLA season as the live voyage map sees it: three stops, each with Central-time instants.
   Computed at build time; the visitor's browser does the live part (see public/main.js). */
import { conf } from "./conf";
import { rlc, season, seasons, seasonSpan, site, TODAY, type Season } from "./site";
import { central, endOfDay, fmt, parseTime, validDate } from "./time";

export type Stop = {
  title: string; label: string; place: string; line: string; when: string; whenLong: string;
  /** countdown target, start of day one, end of the last day (ms); null when the date isn't set */
  start: number | null; day0: number | null; end: number | null; days: number;
};

function when(a: string, b: string, year: boolean) {
  const s = central(a, 12)!, e = central(b, 12)!, y = year ? `, ${fmt(e, { year: "numeric" })}` : "";
  if (a === b) return fmt(s, { weekday: year ? undefined : "short", month: "short", day: "numeric" }) + y;
  const sm = fmt(s, { month: "short" }), em = fmt(e, { month: "short" });
  const sd = fmt(s, { day: "numeric" }), ed = fmt(e, { day: "numeric" });
  return (sm === em ? `${sm} ${sd}–${ed}` : `${sm} ${sd} – ${em} ${ed}`) + y;
}

type RawStop = { title: string; label: string; place: string; venue: string; start: string; end: string; time: string; line?: string };

/** One season's three stops, validated. Problems go into `warnings` (printed by the build). */
function computeStops(raw: RawStop[], warnings: string[], year: string) {
  const { start: seasonStart, end: seasonEnd } = seasonSpan(year);
  const stops: Stop[] = raw.map((r) => {
    const end = r.end || r.start;
    const ok = validDate(r.start) && validDate(end);
    if (r.start && !ok) warnings.push(`${year} ${r.title}: "${r.start}${r.end && r.end !== r.start ? ` to ${r.end}` : ""}" isn't a date. Use YYYY-MM-DD, e.g. 2027-04-05.`);
    const t = r.time ? parseTime(r.time) : null;
    if (r.time && !t) warnings.push(`${year} ${r.title}: start time "${r.time}" wasn't understood. Use something like 8:00 AM.`);
    const line = r.line ?? (r.venue ? (r.place && !r.venue.includes(r.place) ? `${r.venue}, ${r.place}` : r.venue) : r.place);
    let s = ok ? central(r.start, ...(t ?? [0, 0])) : null, e = ok ? endOfDay(end) : null;
    if (s != null && e != null && e < s) { warnings.push(`${year} ${r.title}: the end date is before the start date.`); s = e = null; }
    if (s != null && (s < seasonStart || s > seasonEnd)) { warnings.push(`${year} ${r.title} (${r.start}) isn't in the ${year} school year (Aug 1 to Jul 31). Check the year.`); s = e = null; }
    const days = s != null ? Math.round((central(end, 12)! - central(r.start, 12)!) / 864e5) + 1 : 0;
    return {
      title: r.title, label: r.label, place: r.place, line,
      when: s != null ? when(r.start, end, false) : "", whenLong: s != null ? when(r.start, end, true) : "",
      start: s, day0: s != null ? central(r.start) : null, end: e, days,
    };
  });
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i];
    if (a.end != null && b.start != null && b.start < a.end) warnings.push(`${year}: ${b.title} starts before ${a.title} ends. Check the dates.`);
  }
  return { year, seasonStart, seasonEnd, stops };
}

const stopsOf = (s: Season, hostPlace: string, hostLine: string, hostKnown: boolean): RawStop[] => [
  { title: "Regionals", label: "Regional", place: hostPlace, venue: hostLine, start: s.regional.date, end: s.regional.date, time: s.regional.startTime, line: hostKnown ? undefined : "Host school to be announced" },
  { title: "State", label: "State", place: s.state.city || "Wisconsin", venue: s.state.venue, start: s.state.start, end: s.state.end, time: s.state.startTime },
  { title: "Nationals", label: "National", place: s.national.city || "To be announced", venue: s.national.venue, start: s.national.start, end: s.national.end, time: s.national.startTime },
];

/**
 * The current season (from rlc/season, so Sheet edits count) plus every later season in `seasons`.
 * The browser picks whichever season today falls in, so the map rolls over on August 1 even
 * if the site isn't rebuilt that day.
 */
export function voyage() {
  const c = conf();
  const warnings: string[] = [];
  const cur: Season = { year: site.schoolYear, regional: { host: rlc.hostSchool, city: rlc.hostCity, hostedByUs: rlc.hostedByUs, date: rlc.date, startTime: rlc.startTime, registrationUrl: rlc.registrationUrl }, state: season.state, national: season.national };
  const now = computeStops(stopsOf(cur, c.known ? c.hostCity : "Host TBA", c.known ? c.hostSchool : "Host school to be announced", c.known), warnings, cur.year);
  const later = seasons.filter((s) => s.year > cur.year).map((s) => {
    const known = s.regional.hostedByUs || !!s.regional.host;
    const host = s.regional.hostedByUs ? site.school : s.regional.host;
    return computeStops(stopsOf(s, known ? (s.regional.hostedByUs ? "Pewaukee" : s.regional.city || "Region 7") : "Host TBA", known ? host : "Host school to be announced", known), warnings, s.year);
  });
  const all = [now, ...later];
  if (!now.stops.some((s) => s.start != null)) warnings.push(`No conference dates are set for ${cur.year}. Add them to \`seasons\` in src/content/site.ts (or the Sheet); until then the map says "coming soon".`);
  if (!later.length) warnings.push(`No season after ${cur.year} is listed. Add next year's dates to \`seasons\` once Wisconsin FBLA posts them, or the map will say "coming soon" from August 1.`);
  return { ...now, stops: now.stops, seasons: all, warnings, schoolYear: cur.year, today: TODAY };
}
