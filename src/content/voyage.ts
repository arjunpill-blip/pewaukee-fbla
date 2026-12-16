/* The FBLA season as the live voyage map sees it: three stops, each with Central-time instants.
   Computed at build time; the visitor's browser does the live part (see public/main.js). */
import { conf } from "./conf";
import { rlc, season, site } from "./site";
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

export function voyage() {
  const c = conf();
  const raw = [
    { title: "Regionals", label: "Regional", place: c.hostCity, venue: c.hostSchool, start: rlc.date, end: rlc.date, time: rlc.startTime },
    { title: "State", label: "State", place: season.state.city, venue: season.state.venue, start: season.state.start, end: season.state.end, time: season.state.startTime },
    { title: "Nationals", label: "National", place: season.national.city, venue: season.national.venue, start: season.national.start, end: season.national.end, time: season.national.startTime },
  ];
  const warnings: string[] = [];
  const stops: Stop[] = raw.map((r) => {
    const end = r.end || r.start;
    const ok = validDate(r.start) && validDate(end);
    if (r.start && !ok) warnings.push(`${r.title}: "${r.start}${r.end && r.end !== r.start ? ` to ${r.end}` : ""}" isn't a date. Use YYYY-MM-DD, e.g. 2027-04-05.`);
    const t = r.time ? parseTime(r.time) : null;
    if (r.time && !t) warnings.push(`${r.title}: start time "${r.time}" wasn't understood. Use something like 8:00 AM.`);
    const place = r.venue ? (r.venue.includes(r.place) ? r.venue : `${r.venue}, ${r.place}`) : r.place;
    let s = ok ? central(r.start, ...(t ?? [0, 0])) : null, e = ok ? endOfDay(end) : null;
    if (s != null && e != null && e < s) { warnings.push(`${r.title}: the end date is before the start date.`); s = e = null; }
    const days = s != null ? Math.round((central(end, 12)! - central(r.start, 12)!) / 864e5) + 1 : 0;
    return {
      title: r.title, label: r.label, place: r.place, line: place,
      when: s != null ? when(r.start, end, false) : "", whenLong: s != null ? when(r.start, end, true) : "",
      start: s, day0: s != null ? central(r.start) : null, end: e, days,
    };
  });
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i];
    if (a.end != null && b.start != null && b.start < a.end) warnings.push(`${b.title} starts before ${a.title} ends. Check the dates.`);
  }
  // The season runs August 1 to July 31. Work out which one from the first date we know.
  const first = stops.find((s) => s.start != null)?.start;
  let y = Number(site.schoolYear.slice(0, 4)) || new Date().getFullYear();
  if (first != null) { const fy = Number(fmt(first, { year: "numeric" })), fm = Number(fmt(first, { month: "numeric" })); y = fm >= 8 ? fy : fy - 1; }
  const seasonStart = central(`${y}-08-01`)!, seasonEnd = endOfDay(`${y + 1}-07-31`)!;
  for (const s of stops) if (s.start != null && (s.start < seasonStart || s.start > seasonEnd)) warnings.push(`${s.title} (${s.whenLong}) isn't in the ${y}-${String(y + 1).slice(2)} school year. Check the year.`);
  if (Date.now() > seasonEnd) warnings.push(`All the conference dates are from the ${y}-${String(y + 1).slice(2)} season, which is over. Add next season's dates; until then the map says "coming soon".`);
  return { seasonStart, seasonEnd, stops, warnings, schoolYear: `${y}-${String(y + 1).slice(2)}` };
}
