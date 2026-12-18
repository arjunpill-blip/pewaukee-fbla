# Pewaukee FBLA website: project brief for Claude

Read this first in any new chat about this site. It records what has been built, why, how it
is run, and what is still open. It is not part of the website (the build only publishes `src/`
and `public/`), so editing it never changes the live site. The repository is public: never put
passwords, personal emails, phone numbers or spreadsheet links in this file.

## 1. What this is

The website for the **Pewaukee High School chapter of FBLA** (Future Business Leaders of
America), Pewaukee, Wisconsin, Region 7. It replaces the old pewaukeefbla.org (built by a former
student, Ayham Issa, in 2025, on accounts the chapter did not control). Built by a current student
under the name **VIAN Web Studio** (footer credit reads "Website by VIAN Web Studio").

Main goals the student set:
- Look far better than the old site: a bold **pirate theme** (Pewaukee High School is "Home of
  the Pirates"), lots of original graphics, never generic or "white".
- **Independence**: nothing may depend on the student's (or anyone's) personal links. All assets,
  fonts and images live in this repository.
- **Runs itself for years** after the student graduates: dates, countdowns, advisor years and
  the event list update without manual work.

## 2. Where everything is

| Thing | Where |
| --- | --- |
| Live site | https://arjunpill-blip.github.io/pewaukee-fbla/ (GitHub Pages) |
| Code | this repository, `arjunpill-blip/pewaukee-fbla`, branch `main` |
| Deploys | `.github/workflows/deploy.yml`: on every push to `main` and every morning (~4-5 AM Central) |
| Form responses | Google Sheet "Pewaukee FBLA website responses" (tabs: Judge, Join, Contact) in the student's Google account; script `apps-script/Code.gs` deployed there as web app "Pewaukee FBLA website forms" (Execute as: owner, Access: Anyone). Its `/exec` URL is `site.formEndpoint` in `src/content/site.ts` |
| Website settings Sheet | Optional, not created yet. See `SHEET.md` (tabs Settings, Officers, Results, Workshops, Events; published as CSV; URLs go in repo Actions variables `SHEET_*_CSV`) |
| Monthly upkeep | Scheduled Claude task "Pewaukee FBLA monthly website check", 3rd of each month 1:13 PM Central, on the Claude account that set it up; follows `MAINTENANCE.md` |
| claude.ai preview artifact | "Pewaukee FBLA redesign preview" (public link). Secondary and may lag behind; its sandbox blocks outside requests, so **forms never send from it**. The live site is the real thing |

## 3. How the code works

- **Static site**, no framework at runtime. `src/build.tsx` renders React components to plain HTML
  with `renderToStaticMarkup` into `dist/`, and copies `public/` beside them.
- `pnpm install --frozen-lockfile`, `pnpm build`, `npx tsc --noEmit`, `bash tools/check.sh`.
- `public/style.css` and `public/main.js` are hand-written (no bundler). Pages link them as
  `style.css?v=<hash>` (cache-busting in build.tsx) so updates show at once.
- Fonts self-hosted: Archivo (variable) and Big Shoulders Display in `public/fonts`. Icons: Lucide,
  inlined at build time (`src/icons.tsx`); a custom Instagram glyph.
- All illustrations are original inline SVG (`src/art.tsx`, `src/voyage.tsx`, `src/islands.tsx`). The school "P" logo,
  advisor photos and favicon were supplied by the student (in `public/images`).
- Works from `file://` too (no fetches except the forms).

Key files:

| File | Holds |
| --- | --- |
| `src/content/site.ts` | All content and yearly facts: `seasons` (one entry per school year), `site` (email, url, Instagram, formEndpoint), `advisors` (with `since` year), mission, values, officers, achievements, `rlc` and `season` (current season, derived) |
| `src/content/events.ts` | The official 2026-27 list: 76 events in 13 career clusters, team size, grades, elements (OT PROD PJA PRES T S I RP); `FORMATS`, `judgedEvents()` |
| `src/content/time.ts` | Central-time helpers (DST-correct) |
| `src/content/conf.ts` | Regional-conference wording (hosted by us / another school / host not announced) |
| `src/content/voyage.ts` | Turns seasons into the voyage map data, with validation warnings |
| `src/voyage.tsx` | The live voyage map markup (sea chart, ship, pirates, HUD) |
| `src/islands.tsx` | Hand-drawn art for the Regionals, State and Nationals islands (keeps the original outlines, dock points and walking spots) |
| `src/features.tsx` | Student tools markup: "Find your treasure" quiz, saved-events chest (dialog + floating button), star buttons, `CalMenu` (add to calendar) |
| `src/calendar.ts` | Builds a `.ics` file per dated conference into `dist/calendar/` and Google Calendar links (all seasons in `seasons`) |
| `src/sheet.ts` | Optional Google Sheet sync at build time |
| `src/ui.tsx` | Header, footer, Pennant, Pass, forms, event cards/filters, intro |
| `src/pages/*.tsx` | home, rlc (Conference), compete, inner (About, Join, Judge, Contact, 404) |
| `apps-script/Code.gs` | Form backend (copy lives in the Apps Script project) |
| `tools/check.sh` | Pre-publish check: types, syntax, builds on several dates, broken-text scan |
| `tools/apps-script-test.mjs` | Runs `apps-script/Code.gs` locally with fake Google services (spam limits, honeypot, formula guard). `node tools/apps-script-test.mjs` |
| `tools/poster_events.py` | Reads FBLA's yearly Competitive Events poster PDF into the event list |
| `MAINTENANCE.md` | Yearly/monthly checklist and official sources |
| `SHEET.md` | How the chapter Google Sheet works |

## 4. Features built (all live)

- **Pages:** Home, About, Compete, Conference (RLC), Join, Judge, Contact, 404 ("Lost at sea").
- **First-visit intro:** a pirate ship sails in from the right, raises a "PEWAUKEE FBLA" flag, then
  fades into the site. Once per browser session (`sessionStorage['fbla-intro']`), Skip button,
  off under reduced motion.
- **Live voyage map** (Home "The route to nationals" section and Compete): the ship sails the
  season in real time from home port (Aug 1) to Regionals, State and Nationals, with a live
  days/hours/minutes/seconds countdown; on conference days it docks, the camera zooms and pirates
  wearing FBLA ID cards walk onto the island ("Happening now, Day 1 of 2"); after Nationals until
  Jul 31, fireworks spell FBLA over the ship. All seasons in `seasons` are embedded, so the browser
  rolls over to the next season at midnight Aug 1 by itself. Unknown host shows "Host TBA";
  past the last listed season it shows "New route coming soon". Preview any moment with
  `?voyage-now=2027-04-05T10:00` on a page URL.
- **Clickable islands** (Dec 2026): tap an island or its name, or use the Live / Regional / State /
  National buttons in the map panel, to see that stop's date, place, its own countdown and calendar
  links; "Live" (or Escape) goes back to following the ship. The ship, camera and pirates are not affected.
- **"Find your treasure" quiz** (Compete `#quiz`, invite card on Home): five clues (grade, how you like
  to compete, solo/team, career world, speaking comfort) on a treasure-map card with a sailing ship
  progress trail; scores the 76 event cards already on the page and shows 5 picks with reasons, an
  opening treasure chest, "See it" (jumps to the card in the explorer) and "Save all".
- **Saved events (treasure chest)**: star any event (cards, quiz results); saved on the device only
  (`localStorage['fbla-saved-events']`, no accounts). Floating "My list" button opens a panel: share
  link (`compete.html?list=Name~Name#events`, opens a "shared with you" panel), "Email the advisors"
  (mailto with the list), clear. Hidden when JavaScript is off.
- **Add to calendar**: Home route steps, Conference page "Where and when" and the map panel. Google
  Calendar link + `.ics` download (Apple, Outlook), all-day events in Central dates; regenerated
  every build from `seasons`, so new years appear by themselves.
- **Pennant flags** (gold swallowtail flag on a mast, rises then flutters) replace pill badges in
  every hero.
- **Event explorer** (Compete): filter by way to compete (test / presentation / role play or
  interview / build ahead), career cluster, "grades 9-10 events only", and search. Home has four
  "ways to compete" cards linking to the filtered explorer (`compete.html?format=present#events`).
- **Forms** (Join, Judge, Contact) post to the Apps Script; honeypot field; spam limits in the script
  (Dec 2026: identical resend within 10 min saved once, 10 per email per form per hour, more than 150
  forms in 10 min site-wide gets a friendly "busy, try again in a minute" reply; all invisible to real people); judge picker limited to
  3 of the 44 person-judged events; success shows a **message-in-a-bottle card** with a "SENT" wax
  seal and per-form headline ("Welcome aboard, Pirate!", "You're signed on!", "Your bottle is
  afloat!") plus confetti.
- **Advisor years**: "Chapter advisor for N years" counted from `since` (Mr. Prell `since: 2010`,
  i.e. 17 years in 2026-27), at build and in the browser; goes up each Aug 1.
- **Conference page** adapts to whether Pewaukee hosts, another school hosts (2026-27: Menomonee
  Falls High School, Sat Feb 6 2027), or the host is not announced yet.
- SEO/sharing: titles, descriptions, canonical, Open Graph with `images/share.png` (1200x630),
  `sitemap.xml`, `robots.txt`. 404 page sets a `<base>` so it works at any missing address.
- Accessibility: Lighthouse 98-100, axe clean on all pages at 390 and 1440; reduced-motion respected.

## 5. Automation (what runs without anyone)

| What | How |
| --- | --- |
| Daily rebuild | deploy.yml schedule (also applies Sheet edits) |
| Keep GitHub schedules alive (public repos pause them after 60 quiet days) | `.github/workflows/keep-alive.yml`, monthly dated commit to `.github/last-keep-alive` |
| August 1 checklist issue | `.github/workflows/new-school-year.yml` |
| Season rollover, date hiding, countdowns, advisor years | built into the pages |
| Checking new dates, advisors, the new event poster | the monthly Claude task, by `MAINTENANCE.md` |

## 6. Facts and sources (as of Dec 2026)

- 2026-27: Regionals (Region 7 RLC) Sat Feb 6 2027 at Menomonee Falls High School (start time not
  published); State (SLC) Apr 5-6 2027, KI Convention Center, Green Bay; Nationals (NLC) Jun 23-26
  2027, Columbus, Ohio.
- 2027-28: RLC Feb 5 2028 (host not announced), SLC Apr 10-11 2028 Green Bay, NLC Jun 23-26 2028
  Anaheim, California. 2028-29: RLC Feb 3 2029, SLC Apr 9-10 2029 Green Bay, NLC Jun 25-28 2029
  Indianapolis, Indiana.
- Sources: Wisconsin FBLA calendar (updated 11/11/2026, linked from wifbla.org), fbla.org NLC page.
- Advisors: Shawn Prell (chapter advisor; old site said "15 years" in 2024-25, so `since: 2010`,
  **not yet confirmed**) and John Blechacz. Contact email on the site is Mr. Prell's school address.
- Events: FBLA "Competitive Events 2026-2027 Overview" poster (high school), 76 events. The poster
  PDF is FBLA's and is not committed.

## 7. Decisions and rules (keep them)

- **Do not use the taste-skill.** It was tried early: the student said the result looked worse
  than the old site ("why is it so white"). Its rules (photos lead, no drawn art, pause buttons on
  any motion over 5 s, its own page kit) conflict with this site's illustrated, animated pirate
  style. Upgrade graphics by hand or with generated art instead.
- Theme: Pirates red/black/white with FBLA gold; thick ink outlines, hard offset shadows,
  parchment, ships, sea charts. The student wants things "extraordinary", not generic.
- Do not copy the official FBLA logo or other brands. The school "P" logo was provided by the student.
- **Honest wording:** never promise things nobody arranged (e.g. "we'll pass your name to the host
  school"). Never invent officers, results, testimonials or dates.
- Use only official sources for dates, advisors and events; if unclear or conflicting, change
  nothing and report.
- Nothing may depend on personal or third-party hosting (fonts, images self-hosted).
- Keep the site working from `file://` and with JavaScript off (content still readable).

## 8. Testing and publishing (how changes have been made)

1. Edit, then `npx tsc --noEmit` and `node --check public/main.js`.
2. `bash tools/check.sh` must print ALL CHECKS PASSED.
3. For visual or behaviour changes, test in a real browser (Playwright + Chrome), desktop 1280
   and phone 390 (also 320), check console errors, horizontal overflow and the feature itself.
   Forms: intercept `https://script.google.com/**` and fake `{"status":"success"}` so tests never
   add rows to the real spreadsheet.
4. Commit with a clear message, push to `main`, wait for the "Build and deploy" run
   (https://api.github.com/repos/arjunpill-blip/pewaukee-fbla/actions/runs?per_page=1), then check
   the live page (add `?fresh=<sha>` to dodge the browser cache).

Gotchas already hit (don't reintroduce):
- The header has a backdrop blur, which traps `position: fixed` children: the phone menu is
  `position: absolute; top: 100%` inside the sticky header, and there is no page scroll-lock
  (locking `body` with `html { overflow-x: clip }` broke the sticky header).
- `main.js` runs top to bottom: don't use a `const` before its definition (a TDZ error kills
  every script on the page).
- A pseudo-element inside `:is()` makes the whole CSS rule invalid.
- Playwright's `.click()` on a sticky-header button scrolls the page; use `touchscreen.tap` or
  real coordinates when measuring scroll.
- Chrome refuses font preloads from `file://`; the preload is added by script only over http(s).
- `<text>` and labels in the voyage SVG that JS updates carry `vy-place` / `data-hud`.

## 9. Open items (as of Dec 17, 2026)

1. **Confirm Mr. Prell's first year as advisor** (currently 2010) and update `since`.
2. **Ownership hand-over before the student graduates**: move the repository to a chapter or
   advisor-owned GitHub account/organization (e.g. an organization named `pewaukeefbla`, which
   would also give pewaukeefbla.github.io); recreate/transfer the responses spreadsheet and Apps
   Script into Mr. Prell's Google account and redeploy; decide who keeps the monthly Claude task
   (or rely on the free GitHub automation + August checklist). Write a one-page hand-over guide
   for Mr. Prell.
3. **School web filter (Linewize)** may block `github.io`; not yet tested on a school Chromebook.
   Options discussed: ask IT to allow it; point **pewaukeefbla.org** at GitHub Pages (needs whoever
   controls that domain; set `site.url`, add a CNAME file); or buy a chapter domain. Avoid proxy or
   mirror tricks.
4. **Island art upgrade: done (Dec 17, 2026).** The three islands are now hand-drawn SVG in
   `src/islands.tsx`: Regionals lighthouse cove (sweeping beam), State hill with a domed convention
   hall and harbor, Nationals treasure island with a gold trophy tower, X and chest; beach, grass,
   moving foam, dotted depth lines and hard ink shadows. Same outlines as before, so `WALK`, `FOCUS`
   and `SEGS` in `src/voyage.tsx` did not change. AI art was tried first (SpriteCook, one test image)
   and rejected: its tilted 3D game look clashed with the flat chart, and the cloud workspace can't
   download from api.spritecook.ai. The home port ("Set sail") island is still the simple old shape.
5. Chapter content still missing: meeting times, dues, officers, results/awards, real chapter
   photos, Regionals start time. These belong in the Google Sheet (SHEET.md) or `site.ts`.
6. Form email notifications are off (`NOTIFY_EMAIL` in the Apps Script); turn on if wanted.
   The spam-limit version of `Code.gs` is live: deployed Dec 17, 2026 as Version 2 of the existing
   "Website forms v1" deployment (same /exec URL); checked with a no-save oversized test. After any
   future edit: Deploy > Manage deployments > pencil > Version: New version > Deploy (never "New
   deployment", which changes the URL). Confirmation emails to people who fill in the forms were discussed and **left out for now**: they
   would be sent from the student's personal Gmail. Revisit after the Apps Script moves to the
   advisor's or chapter's account. A recruiting QR-code poster was also discussed and skipped.
7. Which of the 76 events Region 7 actually runs at Regionals is unknown; the conference pages
   avoid claiming a count.

## 10. Working with the student

- Explain in plain language; they are a high-school student, comfortable with code basics.
- Before big or irreversible steps, say what you'll do and what they might have missed.
- Double-check and test before saying something is done; verify on the live site.
- Credit stays "VIAN Web Studio". Keep the pirate theme and make visuals bold and themed.

## History (short)

Analysis of old site → first build → taste-skill attempt rejected → pirate rebuild with heavy
original graphics → self-hosted assets, advisor photos, school logo favicon → first-visit ship
intro → VIAN credit, Menomonee Falls hosting, data-driven yearly facts, Google Sheet sync,
August reminder → live voyage map with countdown, docking pirates, fireworks → official 2026-27
event list (76) with explorer filters → remove conference hero badge → forms connected to Google
Sheet → GitHub Pages deploy → pennant flags, cache-busting → audit fixes (404, previews, a11y,
phone menu) → multi-season automation, keep-alive, monthly task → message-in-a-bottle success card →
hand-drawn island art on the voyage map → clickable islands, event quiz, saved-events chest,
add-to-calendar.
