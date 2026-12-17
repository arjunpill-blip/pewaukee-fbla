/*
 * ─────────────────────────────────────────────────────────────
 *  PEWAUKEE FBLA — SITE CONTENT
 *  Year-to-year facts (conference host and date, meetings, dues, officers, results)
 *  normally come from the chapter's Google Sheet: see SHEET.md. The values below are
 *  the fallback the site uses when no Sheet is connected or it can't be reached.
 *  Anything set to null / [] / "" shows a tidy "coming soon" state instead of breaking.
 * ─────────────────────────────────────────────────────────────
 */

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

  schoolYear: "2026-27",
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
  { name: "Shawn Prell", role: "Business Education Teacher", note: "Chapter advisor for 15 years", email: "prelsha@pewaukeeschools.org", photo: "images/advisor-prell.jpg" },
  { name: "John Blechacz", role: "Business Education Teacher", note: "Chapter advisor", email: "", photo: "images/advisor-blechacz.jpg" },
];

// Add the officer team here, e.g. { role: "President", name: "Jane Doe", grade: "12" }.
// The officer section only appears once this list has people in it.
export const officers: { role: string; name: string; grade?: string }[] = [];

// Results, awards, state/national qualifiers. Newest first.
export const achievements: { year: string; title: string; detail?: string }[] = [];

export const rlc = {
  name: "Region 7 Leadership Conference",
  short: "RLC",

  // ── This school year's conference ─────────────────────────
  hostedByUs: false, // true in years Pewaukee High School hosts
  hostSchool: "Menomonee Falls High School",
  hostCity: "Menomonee Falls",
  // Date as YYYY-MM-DD and a start time like "8:00 AM". Empty = "date coming soon".
  // Once the date has passed, the site stops showing it on its own.
  date: "2027-02-06",
  startTime: "",
  registrationUrl: "", // link chapters use to register, if any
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

/*
 * The rest of the FBLA season, for the live voyage map. Dates are YYYY-MM-DD, Central time.
 * Leave a date empty and the map says "date coming soon". Normally these come from the Sheet.
 * Wisconsin FBLA publishes them at wifbla.org; nationals at fbla.org/nlc.
 */
export const season = {
  state: { city: "Green Bay", venue: "KI Convention Center", start: "2027-04-05", end: "2027-04-06", startTime: "" },
  national: { city: "Columbus, Ohio", venue: "", start: "2027-06-23", end: "2027-06-26", startTime: "" },
};

// Competitive events live in ./events.ts (the official FBLA list for the year).
export { allEvents } from "./events";
