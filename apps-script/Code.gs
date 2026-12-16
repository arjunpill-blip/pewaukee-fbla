/**
 * Pewaukee FBLA — form backend (Google Apps Script)
 *
 * Receives the Judge, Contact and Join forms from the website and writes each
 * one to its own tab in the Google Sheet this script is attached to.
 * Optionally emails a notification for every submission.
 *
 * SET UP (one time, from a CHAPTER-OWNED Google account — e.g. the advisor's):
 *   1. Create a Google Sheet named "Pewaukee FBLA website responses".
 *   2. Extensions → Apps Script. Delete the sample code, paste this file, Save.
 *   3. Set NOTIFY_EMAIL below (or leave "" for no emails).
 *   3b. Pick "setup" in the function menu and press Run: it makes the Judge, Join and
 *       Contact tabs with their headers, and asks for permission once.
 *   4. Deploy → New deployment → type "Web app".
 *        Execute as: Me      Who has access: Anyone
 *   5. Approve the permissions, copy the Web app URL (ends in /exec).
 *   6. Paste it into src/content/site.ts → formEndpoint, push, done.
 *
 * After editing this script later: Deploy → Manage deployments → Edit → New version
 * (the URL stays the same).
 */

const NOTIFY_EMAIL = ""; // e.g. "prelsha@pewaukeeschools.org"

const SHEETS = {
  judge:   ["Submitted", "Name", "Email", "Profession", "Organization", "Phone", "Events"],
  contact: ["Submitted", "Name", "Email", "Role", "Message"],
  join:    ["Submitted", "Name", "Email", "Grade", "Interest"],
};

const FIELDS = {
  judge:   ["name", "email", "profession", "organization", "phone", "events"],
  contact: ["name", "email", "role", "message"],
  join:    ["name", "email", "grade", "interest"],
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const p = readParams(e);
    const type = String(p.formType || "");
    if (!SHEETS[type]) return json({ status: "error", message: "Unknown form" });
    if (p.website) return json({ status: "success" }); // honeypot: silently drop bots
    if (!p.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email || "")) {
      return json({ status: "error", message: "Name and a valid email are required" });
    }

    const sheet = getSheet(type);
    const row = [new Date()].concat(FIELDS[type].map((f) => clean(p[f])));
    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      const lines = SHEETS[type].slice(1).map((h, i) => h + ": " + row[i + 1]).join("\n");
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        replyTo: p.email,
        subject: "Pewaukee FBLA website — new " + type + " form from " + clean(p.name),
        body: lines,
      });
    }
    return json({ status: "success" });
  } catch (err) {
    return json({ status: "error", message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// The site's forms post as multipart FormData. Apps Script fills e.parameter for most posts;
// when it does not, the fields are read from the raw body here. Repeated fields (the judge's
// events) are joined with commas.
function readParams(e) {
  const out = {};
  const multi = (e && e.parameters) || {};
  Object.keys(multi).forEach((k) => { out[k] = [].concat(multi[k]).join(", "); });
  if (Object.keys(out).length || !e || !e.postData) return out;
  const body = e.postData.contents || "";
  const re = /name="([^"]+)"\r?\n\r?\n([\s\S]*?)\r?\n--/g;
  let m;
  while ((m = re.exec(body))) out[m[1]] = out[m[1]] ? out[m[1]] + ", " + m[2] : m[2];
  return out;
}

function doGet() {
  return json({ status: "ok", message: "Pewaukee FBLA form endpoint is running." });
}

/** Run once from the editor: creates every tab with headers and removes the empty "Sheet1". */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEETS).forEach(getSheet);
  const blank = ss.getSheetByName("Sheet1");
  if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);
}

function getSheet(type) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const name = type.charAt(0).toUpperCase() + type.slice(1);
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(SHEETS[type]);
    sheet.getRange(1, 1, 1, SHEETS[type].length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Keep cells as plain text: trims, caps length, and stops spreadsheet formula injection.
function clean(v) {
  let s = String(v == null ? "" : v).trim().slice(0, 2000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
