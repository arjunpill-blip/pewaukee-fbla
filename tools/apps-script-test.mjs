// Tests apps-script/Code.gs locally, with small stand-ins for Google's services
// (Sheets, Cache, Lock, Utilities). Nothing is sent anywhere.   node tools/apps-script-test.mjs
import fs from "node:fs";
import vm from "node:vm";
import crypto from "node:crypto";

const code = fs.readFileSync(new URL("../apps-script/Code.gs", import.meta.url), "utf8");
let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? "ok  " : "FAIL"} ${msg}`); if (!cond) fail++; };

function world() {
  const sheets = {}, cache = new Map(); let now = Date.parse("2027-01-10T15:00:00Z"), lockFree = true;
  const ctx = {
    console,
    Date: class extends Date { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({
      getSheetByName: (n) => sheets[n] || null,
      insertSheet: (n) => (sheets[n] = { rows: [], appendRow(r) { this.rows.push(r); }, getRange: () => ({ setFontWeight() {} }), setFrozenRows() {}, getLastRow() { return this.rows.length; } }),
      getSheets: () => Object.values(sheets), deleteSheet() {},
    }) },
    CacheService: { getScriptCache: () => ({
      get: (k) => { const v = cache.get(k); return v && v.until > now ? v.val : null; },
      put: (k, val, ttl) => cache.set(k, { val, until: now + ttl * 1000 }),
    }) },
    LockService: { getScriptLock: () => ({ tryLock: () => lockFree, releaseLock() {} }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: "sha256" }, Charset: { UTF_8: "utf8" },
      computeDigest: (_a, s) => [...crypto.createHash("sha256").update(s, "utf8").digest()],
      base64EncodeWebSafe: (b) => Buffer.from(b).toString("base64url"),
    },
    MailApp: { sendEmail() {} },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t) => ({ setMimeType: () => JSON.parse(t) }) },
  };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return {
    post: (fields) => ctx.doPost({ parameters: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, [v]])), postData: { contents: JSON.stringify(fields) } }),
    rows: (n) => (sheets[n] ? sheets[n].rows.length - 1 : 0),
    wait: (min) => { now += min * 60000; },
    lock: (v) => { lockFree = v; },
    cell: (n, r, c) => sheets[n].rows[r][c],
  };
}

const join = (i, extra = {}) => ({ formType: "join", name: `Student ${i}`, email: `s${i}@pewaukeeschools.org`, grade: "10", interest: "Coding", ...extra });

// 1. normal people
let w = world();
ok(w.post(join(1)).status === "success" && w.rows("Join") === 1, "a normal sign-up is saved");
ok(w.post(join(2)).status === "success" && w.rows("Join") === 2, "a second student is saved");
ok(w.post({ formType: "contact", name: "Parent", email: "p@example.com", role: "Parent", message: "Hi" }).status === "success" && w.rows("Contact") === 1, "contact form works");
ok(w.post({ formType: "judge", name: "Judge", email: "j@example.com", profession: "CPA", organization: "Firm", phone: "x", events: "Accounting" }).status === "success" && w.rows("Judge") === 1, "judge form works");

// 2. double-click / resend: still "success" for the person, saved once
ok(w.post(join(1)).status === "success" && w.rows("Join") === 2, "the exact same form again is answered 'sent' but not saved twice");
w.wait(11);
ok(w.post(join(1)).status === "success" && w.rows("Join") === 3, "after 10 minutes the same form is saved again");
ok(w.post(join(1, { interest: "Marketing" })).status === "success" && w.rows("Join") === 4, "the same person with a changed answer is saved");

// 3. one email hammering the form
w = world();
for (let i = 0; i < 15; i++) w.post(join(7, { interest: `try ${i}` }));
ok(w.rows("Join") === 10, `one email is capped at 10 saves an hour (saved ${w.rows("Join")})`);
ok(w.post(join(7, { interest: "more" })).status === "success", "over the cap, the sender still sees 'sent'");
ok(w.post({ formType: "contact", name: "Same", email: "s7@pewaukeeschools.org", role: "Student", message: "hi" }).status === "success" && w.rows("Contact") === 1, "the cap is per form: the same email can still use another form");
w.wait(61);
ok(w.post(join(7, { interest: "next hour" })).status === "success" && w.rows("Join") === 11, "an hour later that email can send again");

// 4. a flood from many fake emails
w = world();
let busy = 0;
for (let i = 0; i < 170; i++) if (w.post(join(1000 + i)).status === "busy") busy++;
ok(w.rows("Join") === 150 && busy === 20, `a flood stops at 150 per 10 minutes (saved ${w.rows("Join")}, asked to wait ${busy})`);
w.wait(11);
ok(w.post(join(5000)).status === "success" && w.rows("Join") === 151, "after the flood window, forms are saved again");

// 5. a busy club fair: 60 real students in 10 minutes, all saved
w = world();
let fair = 0;
for (let i = 0; i < 60; i++) { if (w.post(join(i)).status === "success") fair++; w.wait(.15); }
ok(fair === 60 && w.rows("Join") === 60, "60 students signing up in 10 minutes are all saved");

// 6. other protections still work
w = world();
ok(w.post(join(1, { website: "spam.example" })).status === "success" && w.rows("Join") === 0, "honeypot: bots are told 'sent' and nothing is saved");
ok(w.post(join(1, { email: "not-an-email" })).status === "error", "a bad email is refused");
ok(w.post({ formType: "evil", name: "x", email: "x@y.zz" }).status === "error", "an unknown form type is refused");
w.post(join(2, { interest: "=HYPERLINK(\"http://evil\")" }));
ok(String(w.cell("Join", 1, 4)).startsWith("'="), "spreadsheet formulas are stored as plain text");
ok(w.post({ ...join(3), interest: "x".repeat(60000) }).status === "error" && w.rows("Join") === 1, "an oversized post is refused");
w.lock(false);
ok(w.post(join(9)).status === "busy", "if the sheet is locked for 10 s, the sender is asked to try again (not an error)");

console.log(fail ? `\n${fail} FAILED` : "\nALL APPS SCRIPT TESTS PASSED");
process.exit(fail ? 1 : 0);
