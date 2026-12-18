/*
 * "Add to calendar" for Regionals, State and Nationals.
 * Every build writes one .ics file per dated conference into dist/calendar/ (Apple Calendar,
 * Outlook and most other apps open these) and makes a Google Calendar link for it. The dates come
 * from the same `seasons` data as the voyage map, so the daily rebuild keeps them current.
 * All-day events in Pewaukee (Central) dates; if a start time is known it goes in the notes.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "./content/site";
import { TZ } from "./content/time";
import type { Stop } from "./content/voyage";

export type Cal = { ics: string; google: string };

const NAMES: Record<string, string> = {
  Regionals: "FBLA Region 7 Leadership Conference (Regionals)",
  State: "Wisconsin FBLA State Leadership Conference",
  Nationals: "FBLA National Leadership Conference",
};

const ymd = (ms: number) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
const plusDay = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10); };
const compact = (s: string) => s.replace(/-/g, "");
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** What goes in the event: title, all-day dates (end is the day after the last day), place, notes. */
function details(year: string, s: Stop) {
  if (s.day0 == null || s.start == null || !s.days) return null;
  const first = ymd(s.day0 + 12 * 36e5), last = ymd(s.day0 + (s.days - 1) * 864e5 + 12 * 36e5);
  const timed = s.start !== s.day0 ? new Date(s.start).toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" }) : "";
  const known = s.line && !/to be announced/i.test(s.line);
  return {
    title: NAMES[s.title] ?? s.title,
    start: compact(first), end: compact(plusDay(last)),
    location: known ? s.line : "",
    notes: `Pewaukee FBLA, ${year} season.${timed ? ` Starts at ${timed} (Central time).` : ""} Dates from the official FBLA and Wisconsin FBLA calendars. Updates: ${site.url}`,
  };
}

export const icsPath = (year: string, s: Stop) => `calendar/${year}-${slug(s.title)}.ics`;

/** Links for one stop, or null when its dates aren't set yet. */
export function calLinks(year: string, s: Stop): Cal | null {
  const e = details(year, s);
  if (!e) return null;
  const q = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: `${e.start}/${e.end}`, details: e.notes });
  if (e.location) q.set("location", e.location);
  return { ics: icsPath(year, s), google: `https://calendar.google.com/calendar/render?${q}` };
}

const escText = (t: string) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/** iCalendar lines are at most 75 octets; longer ones continue on the next line after a space. */
function fold(line: string) {
  const out: string[] = []; let cur = "", n = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ""; n = 0; }
    cur += ch; n += b;
  }
  out.push(cur);
  return out.join("\r\n ");
}

function ics(year: string, s: Stop, stamp: string) {
  const e = details(year, s)!;
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pewaukee FBLA//Chapter website//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${year}-${slug(s.title)}@pewaukee-fbla`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${e.start}`,
    `DTEND;VALUE=DATE:${e.end}`,
    `SUMMARY:${escText(e.title)}`,
    ...(e.location ? [`LOCATION:${escText(e.location)}`] : []),
    `DESCRIPTION:${escText(e.notes)}`,
    `URL:${site.url}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT", "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** Write a .ics file for every dated stop of every listed season. Returns how many were written. */
export function writeCalendars(out: string, seasons: { year: string; stops: Stop[] }[]) {
  const dir = join(out, "calendar");
  mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  let n = 0;
  for (const se of seasons) for (const s of se.stops) {
    if (!details(se.year, s)) continue;
    writeFileSync(join(out, icsPath(se.year, s)), ics(se.year, s, stamp));
    n++;
  }
  return n;
}
