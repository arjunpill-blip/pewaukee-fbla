# Updating the site from the chapter Google Sheet

Officers update the yearly facts in a Google Sheet; no code needed. Conference dates for coming years are also
built into the site (`seasons` in src/content/site.ts, kept up to date by the monthly check in MAINTENANCE.md),
so the Sheet is only needed for things like officers, meetings and dues, or to correct a date. The site reads the Sheet
every morning and rebuilds itself. If the Sheet is ever unreachable, the site keeps the last
values in `src/content/site.ts`, so it never breaks.

## One-time setup (advisor's Google account, not a student's)

1. Create a Google Sheet called **Pewaukee FBLA website** with four tabs:
   **Settings**, **Officers**, **Results**, **Workshops**, **Events**.
2. Import each file from `sheet-template/` into its tab (File → Import → Upload → "Replace current sheet").
3. File → Share → **Publish to web**. For each tab, choose the tab and **Comma-separated values (.csv)**,
   click Publish and copy the link.
4. In the GitHub repo: Settings → Secrets and variables → Actions → **Variables** → New variable.
   Add `SHEET_SETTINGS_CSV`, `SHEET_OFFICERS_CSV`, `SHEET_RESULTS_CSV`, `SHEET_WORKSHOPS_CSV`, `SHEET_EVENTS_CSV` with those links.
5. Actions → Build and deploy → **Run workflow**. Done.

## Every year (a GitHub issue reminds you each August 1)

| Tab | What to change |
| --- | --- |
| Settings | `school_year`; Regionals host (`conference_hosted_by_us` = yes/no, host school, host city) and `conference_date`; State and nationals cities and dates (`state_*`, `national_*`); meetings and dues |
| Officers | One row per officer: role, name, grade |
| Results | One row per award or qualifier: year, title, detail |
| Workshops | This year's conference workshops, one row each: track, workshop (leave empty if unknown) |
| Events | FBLA's competitive events for the year, one row each: cluster, event, team_size (1, 1-3, 4-5), grades (9-12 or 9-10), elements. Copy them from FBLA's yearly "Competitive Events Overview" poster. Elements use the poster's codes separated by spaces: `OT` objective test, `PROD` production, `PJA` pre-judged asset, `PRES` presentation, `T` topic, `S` speech, `I` interview, `RP` role play |

How the site reacts:

- **Hosting year** (`conference_hosted_by_us` = yes): "We host it" everywhere, Pewaukee map, judge sign-up on.
- **Another school hosts**: their name and city everywhere, a map of their town, and the judge page becomes a judge list.
- **The live voyage map** (Home and Compete pages) sails the chapter's ship from home port (August 1) to Regionals, State and nationals using these dates, counts down to each one, docks with the crew on conference days, and sets off fireworks after nationals until July 31. It runs in the visitor's browser, so it keeps moving even if nobody touches the site.
- **No date yet**: "Date coming soon". **Date has passed**: the site hides it automatically, even if nobody updates anything.

Changes appear the next morning, or right away with Actions → Build and deploy → Run workflow.

Dates are Central time. Use `YYYY-MM-DD` (or a normal Google Sheets date). The build log prints
the season it read, plus a warning for anything it couldn't understand: a bad date, an end before
a start, State before Regionals, or dates from a season that's already over.

To preview the map at any moment of the season, add `?voyage-now=2027-04-05T10:00` to the page
address (works on the live site and on a file opened from disk).

**Important:** fill in `school_year` (e.g. 2027-28). The Sheet's conference dates only count when it
matches the school year the site is in, so last year's Sheet can't drag the site back after August 1.
Blank cells never erase dates the site already knows.
