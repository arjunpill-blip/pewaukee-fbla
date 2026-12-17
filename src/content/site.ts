/*
 * ─────────────────────────────────────────────────────────────
 *  PEWAUKEE FBLA — SITE CONTENT
 *  Year-to-year facts (conference host and date, meetings, dues, officers, results)
 *  normally come from the chapter's Google Sheet: see SHEET.md. The values below are
 *  the fallback the site uses when no Sheet is connected or it can't be reached.
 *  Anything set to null / [] / "" shows a tidy "coming soon" state instead of breaking.
 * ─────────────────────────────────────────────────────────────
 */
import { central, endOfDay, fmt } from "./time";

/*
 * ── FBLA SEASONS ──────────────────────────────────────────────
 * One entry per school year (August 1 to July 31). The site picks the current one from the
 * date, so on August 1 everything (voyage map, countdowns, conference page) moves to the next
 * season on its own. Add future seasons as soon as Wisconsin FBLA (wifbla.org) or FBLA
 * (fbla.org/nlc) announce them. Dates are YYYY-MM-DD in Central time; "" means not announced
 * yet, and the site says "coming soon" for it. Sources for what's below:
 *   Regionals + State: Wisconsin FBLA calendar (updated 11/11/2026). Nationals: fbla.org.
 */
export type Season = {
  year: string; // "2026-27"
  regional: { host: string; city: string; hostedByUs: boolean; date: string; startTime: string; registrationUrl: string };
  state: { city: string; venue: string; start: string; end: string; startTime: string };
  national: { city: string; venue: string; start: string; end: string; startTime: string };
};
const R = (date: string, host = "", city = "", hostedByUs = false) => ({ host, city, hostedByUs, date, startTime: "", registrationUrl: "" });
const L = (city: string, start: string, end: string, venue = "") => ({ city, venue, start, end, startTime: "" });
export const seasons: Season[] = [
  { year: "2026-27", regional: R("2027-02-06", "Menomonee Falls High School", "Menomonee Falls"), state: L("Green Bay", "2027-04-05", "2027-04-06", "KI Convention Center"), national: L("Columbus, Ohio", "2027-06-23", "2027-06-26") },
  { year: "2027-28", regional: R("2028-02-05"), state: L("Green Bay", "2028-04-10", "2028-04-11"), national: L("Anaheim, California", "2028-06-23", "2028-06-26") },
  { year: "2028-29", regional: R("2029-02-03"), state: L("Green Bay", "2029-04-09", "2029-04-10"), national: L("Indianapolis, Indiana", "2029-06-25", "2029-06-28") },
];

/** "Today" for the build. SITE_TODAY=2027-09-01 previews another day (used by tests and the yearly check). */
export const TODAY = process.env.SITE_TODAY ? Date.parse(`${process.env.SITE_TODAY}T12:00:00-06:00`) : Date.now();
/** The school year's first and last instants (Aug 1 00:00 to Jul 31 23:59:59, Central). */
export const seasonSpan = (year: string) => { const y = Number(year.slice(0, 4)); return { start: central(`${y}-08-01`)!, end: endOfDay(`${y + 1}-07-31`)! }; };
const schoolYearOf = (ms: number) => { const y = Number(fmt(ms, { year: "numeric" })), m = Number(fmt(ms, { month: "numeric" })); const s = m >= 8 ? y : y - 1; return `${s}-${String(s + 1).slice(2)}`; };
/** The season the site is in today. Past the last entry, a blank season for the new school year ("coming soon"). */
export const current: Season = (() => {
  const want = schoolYearOf(TODAY);
  const found = seasons.find((s) => s.year === want);
  if (found) return JSON.parse(JSON.stringify(found));
  return { year: want, regional: R(""), state: L("", "", ""), national: L("", "", "") };
})();
/** Whole school years since a start year, counting the current one (Mr. Prell since 2010 → 2026-27 is year 17). */
export const yearsSince = (startYear: number) => Number(current.year.slice(0, 4)) - startYear + 1;

export const site = {
  name: "Pewaukee FBLA",
  school: "Pewaukee High School",
  org: "Future Business Leaders of America",
  // Street and town only on the page (no house number or postcode).
  address: { street: "Lake Street", town: "Pewaukee, Wisconsin" },
  mapsUrl: "https://www.openstreetmap.org/search?query=Pewaukee%20High%20School%20Lake%20Street%20Pewaukee",
  email: "prelsha@pewaukeeschools.org",
  /** The site's public address, ending in "/". Change this if the site moves (e.g. to pewaukeefbla.org). */
  url: "https://arjunpill-blip.github.io/pewaukee-fbla/",
  instagram: { handle: "@pewaukee.fbla", url: "https://www.instagram.com/pewaukee.fbla/" },
  fblaUrl: "https://www.fbla.org/",

  // Paste the Google Apps Script "/exec" web-app URL here (see apps-script/README).
  // Left empty, forms run in preview mode and nothing is sent.
  formEndpoint: "https://script.google.com/macros/s/AKfycbw6GPw66iWQTrMRF7o9WAFZzDcdIUzy-NjLguKZHRxBEQMfeirfViqnkWb69YDv8tE/exec",

  // Meeting info — set to null to show "to be announced".
  meetings: null as null | { when: string; where: string },
  // e.g. "$20 for the year (covers national + state dues)"
  dues: null as null | string,

  schoolYear: current.year,
  credits: { builtBy: "VIAN Web Studio" },
};

export const mission =
  "We prepare Pewaukee High School students to lead in business and entrepreneurship — through competitive events, community service and professional development.";

export const values = [
  { name: "Excellence", text: "Competing at a high level in FBLA events and holding ourselves to the same standard in the classroom." },
  { name: "Leadership", text: "Growing leaders who run meetings, plan events and make a real difference in their community." },
  { name: "Service", text: "Giving back to Pewaukee through community service projects throughout the year." },
];

export const advisors = [
  // photo: a file in public/images/ (square, about 480 px). Leave "" to show initials instead.
  // since: first school year as chapter advisor (e.g. 2010 = the 2010-11 year). The site counts the years itself.
  // The old site said "15 years" in 2024-25, so 2010. Confirm with Mr. Prell.
  { name: "Shawn Prell", role: "Business Education Teacher", since: 2010, note: "", email: "prelsha@pewaukeeschools.org", photo: "images/advisor-prell.jpg" },
  { name: "John Blechacz", role: "Business Education Teacher", since: 0, note: "Chapter advisor", email: "", photo: "images/advisor-blechacz.jpg" },
];

// Add the officer team here, e.g. { role: "President", name: "Jane Doe", grade: "12" }.
// The officer section only appears once this list has people in it.
export const officers: { role: string; name: string; grade?: string }[] = [];

// Results, awards, state/national qualifiers. Newest first.
export const achievements: { year: string; title: string; detail?: string }[] = [];

export const rlc = {
  name: "Region 7 Leadership Conference",
  short: "RLC",

  // ── This school year's conference: from `seasons` above (and the Sheet) ──
  hostedByUs: current.regional.hostedByUs,
  hostSchool: current.regional.host,
  hostCity: current.regional.city,
  date: current.regional.date,
  startTime: current.regional.startTime,
  registrationUrl: current.regional.registrationUrl,
  // This year's workshops, if the host publishes them (same shape as ourWorkshops.tracks).
  tracks: [] as { name: string; items: string[] }[],
  // e.g. { time: "8:00 AM", what: "Check-in and opening session" }
  schedule: [] as { time: string; what: string }[],

  // ── History ───────────────────────────────────────────────
  past: [{ year: 2025, date: "February 7, 2025", host: "Pewaukee High School", start: "8:00 AM" }],
  // The workshop program from the last conference Pewaukee hosted.
  ourWorkshops: {
    year: 2025,
    tracks: [
      { name: "Leadership workshops", items: ["LinkedIn headshots", "Cookie decorating", "Public speaking", "Leadership games"] },
      { name: "Business skills workshops", items: ["Business card design", "Personal finance", "Mock job interviews", "Social media"] },
      { name: "Technology workshops", items: ["Excel", "PowerPoint", "Google Workspace", "Digital portfolios"] },
      { name: "Career prep workshops", items: ["Resume writing", "College application tips", "Networking and communication", "Business etiquette and dress"] },
    ],
  },
};

/** State and nationals for this school year: from `seasons` above (and the Sheet). */
export const season = { state: current.state, national: current.national };

// Competitive events live in ./events.ts (the official FBLA list for the year).
export { allEvents } from "./events";
