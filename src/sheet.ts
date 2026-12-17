/*
 * Google Sheet sync. At build time, read the chapter's published Sheet tabs (CSV) and
 * overwrite the year-to-year values in site.ts. If a tab is missing or unreachable, the
 * values already in site.ts stay in place, so the build never fails because of the Sheet.
 *
 * Each env var is a "Publish to web → CSV" link for one tab (or a local .csv path for testing):
 *   SHEET_SETTINGS_CSV   key,value rows        (see sheet-template/settings.csv)
 *   SHEET_OFFICERS_CSV   role,name,grade       (sheet-template/officers.csv)
 *   SHEET_RESULTS_CSV    year,title,detail     (sheet-template/results.csv)
 *   SHEET_WORKSHOPS_CSV  track,workshop        (sheet-template/workshops.csv)
 *   SHEET_EVENTS_CSV     cluster,event,team_size,grades,elements (sheet-template/events.csv)
 */
import { readFileSync } from "node:fs";
import { achievements, officers, rlc, season, site } from "./content/site";
import { ELEMENTS, setEvents, type Element, type FblaEvent } from "./content/events";

async function load(src: string | undefined, label: string): Promise<string[][] | null> {
  if (!src) return null;
  try {
    const text = /^https?:\/\//.test(src)
      ? await fetch(src, { signal: AbortSignal.timeout(15000) }).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      : readFileSync(src, "utf8");
    return parseCsv(text).slice(1).filter((r) => r.some((c) => c.trim()));
  } catch (e) {
    console.warn(`sheet: couldn't read the ${label} tab (${e}). Keeping the values in site.ts.`);
    return null;
  }
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map((r) => r.map((c) => c.trim()));
}

/** Accepts 2027-02-06 or 2/6/2027 (how Google Sheets writes dates). */
function isoDate(v: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}` : v.trim(); // anything else is kept so the build can warn about it
}
const yes = (v: string) => /^(yes|y|true|1|x)$/i.test(v);

export async function applySheet() {
  const env = process.env;
  const settings = await load(env.SHEET_SETTINGS_CSV, "Settings");
  if (settings) {
    const kv = Object.fromEntries(settings.map(([k, v = ""]) => [k.toLowerCase(), v]));
    const has = (k: string) => k in kv;
    // Season facts (host, dates) only count when the Sheet is filled in for the season the site is in.
    // After August 1 last year's Sheet would otherwise drag the site back a year; and a blank cell
    // never erases a date that's already known (from `seasons` in site.ts).
    const sheetYear = (kv.school_year || "").trim();
    const val = (k: string) => (kv[k] ?? "").trim();
    if (sheetYear && sheetYear !== site.schoolYear) {
      console.warn(`warning: the Sheet's school_year is ${sheetYear} but the site is in ${site.schoolYear}, so its conference dates were skipped. Update the Settings tab for ${site.schoolYear}.`);
    } else {
      if (val("conference_hosted_by_us")) rlc.hostedByUs = yes(val("conference_hosted_by_us"));
      if (val("conference_host_school")) rlc.hostSchool = val("conference_host_school");
      if (val("conference_host_city")) rlc.hostCity = val("conference_host_city");
      if (val("conference_date")) rlc.date = isoDate(val("conference_date"));
      if (val("conference_start_time")) rlc.startTime = val("conference_start_time");
      if (val("conference_registration_link")) rlc.registrationUrl = val("conference_registration_link");
      for (const lvl of ["state", "national"] as const) {
        const t = season[lvl];
        if (val(`${lvl}_city`)) t.city = val(`${lvl}_city`);
        if (val(`${lvl}_venue`)) t.venue = val(`${lvl}_venue`);
        if (val(`${lvl}_start_date`)) t.start = isoDate(val(`${lvl}_start_date`));
        if (val(`${lvl}_end_date`)) t.end = isoDate(val(`${lvl}_end_date`));
        if (val(`${lvl}_start_time`)) t.startTime = val(`${lvl}_start_time`);
      }
    }
    if (has("meetings_when")) site.meetings = kv.meetings_when ? { when: kv.meetings_when, where: kv.meetings_where || "" } : null;
    if (has("dues")) site.dues = kv.dues || null;
    if (has("form_endpoint") && kv.form_endpoint) site.formEndpoint = kv.form_endpoint;
    console.log(`sheet: settings loaded (${settings.length} rows)`);
  }
  const off = await load(env.SHEET_OFFICERS_CSV, "Officers");
  if (off) { officers.splice(0, officers.length, ...off.filter((r) => r[1]).map(([role, name, grade]) => ({ role, name, grade: grade || undefined }))); console.log(`sheet: ${officers.length} officers`); }
  const res = await load(env.SHEET_RESULTS_CSV, "Results");
  if (res) { achievements.splice(0, achievements.length, ...res.filter((r) => r[1]).map(([year, title, detail]) => ({ year, title, detail: detail || undefined }))); console.log(`sheet: ${achievements.length} results`); }
  const ws = await load(env.SHEET_WORKSHOPS_CSV, "Workshops");
  if (ws) {
    const tracks: { name: string; items: string[] }[] = [];
    for (const [track, item] of ws) { if (!track || !item) continue; let t = tracks.find((x) => x.name === track); if (!t) tracks.push((t = { name: track, items: [] })); t.items.push(item); }
    rlc.tracks = tracks; console.log(`sheet: ${tracks.length} workshop tracks`);
  }
  const evs = await load(env.SHEET_EVENTS_CSV, "Events");
  if (evs) {
    const dash = (v: string) => v.replace(/\s+/g, "").replace(/-/g, "–");
    const list: FblaEvent[] = [];
    for (const [cluster, name, team, grades, els] of evs) {
      if (!name) continue;
      const codes = (els || "").toUpperCase().split(/[\s,;/]+/).filter(Boolean);
      const bad = codes.filter((c) => !(c in ELEMENTS));
      if (bad.length) console.warn(`warning: Events tab, "${name}": unknown element ${bad.join(", ")} (use OT PROD PJA PRES T S I RP)`);
      list.push({ name, cluster: cluster || "Other", team: dash(team || "1"), grades: dash(grades || "9-12"), el: codes.filter((c) => c in ELEMENTS) as Element[] });
    }
    // A nearly empty tab is almost certainly a mistake; don't wipe the event list because of it.
    if (list.length >= 10) { setEvents(list); console.log(`sheet: ${list.length} events`); }
    else console.warn(`warning: the Events tab only has ${list.length} events, so the list in src/content/events.ts was kept.`);
  }
}
