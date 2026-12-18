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

/*
 * Spam limits. Set high on purpose: a real person never comes near them.
 *  - The exact same form sent again within 10 minutes (double-click, retry) is saved once;
 *    the sender still sees the normal "sent" message.
 *  - One email address can send the same form up to PER_EMAIL times an hour; more than that
 *    is quietly not saved (only a script would do it).
 *  - If more than BURST forms arrive in total within 10 minutes (a flood), the site asks new
 *    senders to wait a minute and try again. Normal days see a handful a week.
 */
const PER_EMAIL = 10;      // per form type, per hour
const BURST = 150;         // all forms together, per 10 minutes
const MAX_BODY = 50000;    // characters; a real form is a few thousand at most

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
  if (e && e.postData && String(e.postData.contents || "").length > MAX_BODY) {
    return json({ status: "error", message: "That form was too long to send" });
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json({ status: "busy" });
  try {
    const p = readParams(e);
    const type = String(p.formType || "");
    if (!SHEETS[type]) return json({ status: "error", message: "Unknown form" });
    if (p.website) return json({ status: "success" }); // honeypot: silently drop bots
    if (!p.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email || "")) {
      return json({ status: "error", message: "Name and a valid email are required" });
    }

    const verdict = checkLimits(type, p);
    if (verdict === "busy") return json({ status: "busy" });
    if (verdict === "skip") return json({ status: "success" });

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
    console.error(err); // details stay in the Apps Script log, not in the reply
    return json({ status: "error", message: "Something went wrong on our side" });
  } finally {
    lock.releaseLock();
  }
}

/** "ok" to save, "skip" to answer success without saving (repeat or over the per-email limit), "busy" during a flood. */
function checkLimits(type, p) {
  const cache = CacheService.getScriptCache();
  const email = String(p.email || "").trim().toLowerCase();
  const all = FIELDS[type].map((f) => String(p[f] == null ? "" : p[f]).trim()).join("\u0001");
  const dupKey = "dup:" + hash(type + "|" + email + "|" + all);
  if (cache.get(dupKey)) return "skip";

  const emailKey = "em:" + type + ":" + hash(email);
  const sent = Number(cache.get(emailKey) || 0);
  if (sent >= PER_EMAIL) return "skip";

  const burstKey = "burst:" + Math.floor(Date.now() / 600000);
  const total = Number(cache.get(burstKey) || 0);
  if (total >= BURST) return "busy";

  cache.put(dupKey, "1", 600);
  cache.put(emailKey, String(sent + 1), 3600);
  cache.put(burstKey, String(total + 1), 900);
  return "ok";
}

function hash(s) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8));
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
