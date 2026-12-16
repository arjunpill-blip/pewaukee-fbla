/* Central-time helpers. Every date on the site is Pewaukee time, and these handle daylight
   saving (CST in winter, CDT from March to November), so April and June dates are right too. */
export const TZ = "America/Chicago";

const offFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, timeZoneName: "longOffset" });
function offsetMin(ms: number) {
  const v = offFmt.formatToParts(new Date(ms)).find((p) => p.type === "timeZoneName")?.value ?? "GMT-06:00";
  const m = v.match(/GMT(?:([+-])(\d{1,2})(?::?(\d{2}))?)?/);
  if (!m || !m[1]) return 0;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] || 0));
}

/** True for a real calendar date written as YYYY-MM-DD (so 2027-02-30 is rejected). */
export function validDate(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

/** "8:00 AM", "8 am", "1:30 p.m." → [hours, minutes] in 24h, or null. */
export function parseTime(t: string): [number, number] | null {
  const m = t.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s*m\.?$/i);
  if (!m) return null;
  const h = Number(m[1]), mi = Number(m[2] || 0);
  if (h < 1 || h > 12 || mi > 59) return null;
  return [(h % 12) + (/p/i.test(m[3]) ? 12 : 0), mi];
}

/** The instant (ms) of a Central-time wall clock reading, or null for a bad date. */
export function central(date: string, h = 0, min = 0, s = 0): number | null {
  if (!validDate(date)) return null;
  const [y, mo, d] = date.split("-").map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, min, s);
  const first = wall - offsetMin(wall) * 6e4;
  return wall - offsetMin(first) * 6e4; // second pass settles days when the clocks change
}
export const endOfDay = (date: string) => central(date, 23, 59, 59);

export const fmt = (ms: number, o: Intl.DateTimeFormatOptions) => new Date(ms).toLocaleDateString("en-US", { timeZone: TZ, ...o });
