# Yearly maintenance

This is the checklist for keeping the site current. A scheduled Claude task follows it every
month, and a person can follow it the same way. **Rules: use only the official sources below,
never guess, and change nothing when sources disagree or are unclear: report it instead.**

## What runs on its own (nothing to do)

| What | How |
| --- | --- |
| Countdown, voyage map, "Happening now", fireworks | `public/main.js` uses the visitor's clock and the dates in `seasons` |
| Switching to the next season on August 1 | Every season in `seasons` (src/content/site.ts) is built into the page |
| Hiding dates once they pass | `data-until` on dates, and the season logic |
| Mr. Prell's years ("Chapter advisor for N years") | Counted from `since` on each advisor, at build time and in the browser |
| Daily rebuild (picks up Sheet edits and today's date) | `.github/workflows/deploy.yml` |
| Keeping GitHub from pausing the schedules after 60 quiet days | `.github/workflows/keep-alive.yml` commits monthly |
| August 1 checklist issue | `.github/workflows/new-school-year.yml` |

## What needs checking (the monthly task)

### 1. Season dates and places (src/content/site.ts → `seasons`)
Keep the **current season and at least the next one** filled in. One entry per school year.

| Field | Official source |
| --- | --- |
| Regionals (HS RLC) date | Wisconsin FBLA calendar: https://www.wifbla.org (Calendar), the published calendar doc lists several years ahead |
| Regionals host school + city (Region 7) | Wisconsin FBLA RLC page https://www.wifbla.org/hs-rlc and the Region 7 site https://sites.google.com/dpi.wi.gov/fbla-region-7-conference/home. Set `hostedByUs: true` in years Pewaukee High School hosts |
| State (HS SLC) dates, city, venue | Wisconsin FBLA calendar / SLC page |
| Nationals (NLC) dates and city | https://www.fbla.org/ (National Leadership Conference page, "Future NLCs") |
| Regionals start time, registration link | Region 7 site, when published |

Dates are `YYYY-MM-DD`. Leave unknown fields `""`; the site shows "to be announced".
If the chapter's Google Sheet (see SHEET.md) has values for the current season, they win over
`seasons`; the Sheet's `school_year` must match the season or its dates are ignored.

### 2. Advisors (src/content/site.ts → `advisors`)
Check that Shawn Prell and John Blechacz are still the Pewaukee FBLA advisors (Region 7 site,
Pewaukee High School pages, Wisconsin FBLA). Only change this on a clear official statement.
If an advisor changes: update name, role, email, `since`; remove the old photo path and set
`photo: ""` (initials show) until a new photo is supplied. Also update `site.email` if needed.

### 3. Event list (src/content/events.ts), once per school year (posters come out in summer)
1. Find FBLA's new "Competitive Events Overview" poster PDF (high school) for the new school year
   on fbla.org (Competitive Events page). Download it to a temp folder outside the repo.
2. `python3 tools/poster_events.py POSTER.pdf --ts` must exit 0 with no `PROBLEM` lines.
   It prints rows for `ROWS` in events.ts. Replace `ROWS`, set `EVENTS_SEASON` (e.g. "2027-28"),
   and regenerate the Sheet template: `python3 tools/poster_events.py POSTER.pdf --csv sheet-template/events.csv`.
3. If the script reports problems (layout changed), read the poster carefully by hand instead,
   and check the X count per row against the PDF before changing anything.
4. New cluster names need an icon in `src/icons.tsx` (`CLUSTER_ICONS`); unknown ones get a briefcase.
Do not commit the poster PDF itself.

### 4. Check before publishing (always)
```
pnpm install --frozen-lockfile
bash tools/check.sh          # must print ALL CHECKS PASSED
```
`tools/check.sh` type-checks, builds on several dates (today, next August, two years out)
and fails on broken-looking text. Read its warnings: "No season after ... is listed" means
step 1 needs the next season added.

### 5. Publish
Commit with a message that says what changed and the source, push to `main`, then confirm the
"Build and deploy" run succeeds (GitHub Actions). The live site is in `site.url`.

## Not part of the monthly task
Officers, meeting times, dues and results come from the chapter (Google Sheet). Forms, the
response spreadsheet, the domain and account ownership are handled by the chapter's advisors.
