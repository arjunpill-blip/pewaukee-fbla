# Pewaukee FBLA website

The website for the Pewaukee High School chapter of Future Business Leaders of America.
Static HTML pages, pre-rendered from one content file. Pirates theme: red, black and FBLA gold, with original SVG illustrations.

## For officers: updating the site

**Yearly facts (conference host and date, meetings, dues, officers, results) live in the chapter Google Sheet. See [SHEET.md](SHEET.md).** A GitHub issue reminds the chapter every August 1.

Everything else lives in one file: `src/content/site.ts`, which also holds the fallback values used when the Sheet can't be reached.

| To change…                       | Edit in `site.ts`                            |
| -------------------------------- | -------------------------------------------- |
| Conference host, date, time      | `rlc` (or the Sheet's Settings tab)          |
| Workshops                        | `rlc.tracks`                                 |
| Competitive events (yearly)     | Sheet Events tab, or `src/content/events.ts` (copy from FBLA's yearly poster) |
| Officer names (adds the section) | `officers`                                   |
| Results / state qualifiers       | `achievements`                               |
| Meeting time and room            | `site.meetings`                              |
| Dues                             | `site.dues`                                  |
| Advisors (and their photos)      | `advisors` (photos go in `public/images/`)   |

Commit on GitHub and the site rebuilds in about a minute (`.github/workflows/deploy.yml`).

## For developers

```bash
pnpm install
pnpm build      # renders every page into dist/
pnpm preview    # builds, then serves dist/ at http://localhost:3000
```

`pnpm preview` serves the site locally; the built HTML files also open directly in a browser.

```
src/content/site.ts   ← all chapter content
src/pages/            ← home, rlc, compete, and inner.tsx (about, join, judge, contact, 404)
src/ui.tsx            ← header, footer, conference pass, stats, forms
src/art.tsx           ← all illustrations (ship hero, sea-chart map, podium, helm, life ring, clipboard, lake map)
src/icons.tsx         ← Lucide icons (ISC licence), inlined at build
src/build.tsx         ← pre-renders each page with React and writes dist/
public/style.css      ← all styles and animations
public/main.js        ← menu, scroll reveals, counters, map route, event explorer, judge picker, forms
apps-script/Code.gs   ← form backend (Google Apps Script → Google Sheet)
```

Pages: `index.html`, `about.html`, `compete.html`, `rlc.html`, `judge.html`, `join.html`,
`contact.html`, `404.html`. The old `volunteer.html` redirects to `judge.html`.

### Look

Pewaukee Pirates red (#C8102E), black and white with FBLA gold (#F2B33D) for trophies and highlights.
Type: Archivo (headings and body) and Big Shoulders Display (numbers), stored in public/fonts/ (no outside font service).
All motion respects the device's reduce-motion setting.

## Forms

Join, Judge and Contact post to a Google Apps Script that writes each form to its own tab in a
Google Sheet and can email the advisors. Setup is at the top of `apps-script/Code.gs`; paste the
web-app URL into `site.formEndpoint`. Until then the forms show a clear preview-mode notice and send nothing.

## Ownership: read this before graduating

| Thing        | Owner (fill in) |
| ------------ | --------------- |
| Domain       |                 |
| Cloudflare   |                 |
| GitHub org   |                 |
| Apps Script  |                 |

Put the repo in a chapter GitHub organization with an advisor as owner; keep the domain and the
Apps Script in an advisor's account.

## Yearly upkeep

See [MAINTENANCE.md](MAINTENANCE.md): what updates itself, and the monthly checklist (season dates, advisors, event list).

## Live voyage map

`src/voyage.tsx` (markup) and the voyage section of `public/main.js` (motion). The ship's place,
the countdown, docking and the fireworks are all worked out in the visitor's browser from the
season dates baked into the page, so the map is live on any host or straight from a file.
Dates come from the Sheet (see SHEET.md) or `season` / `rlc` in `src/content/site.ts`.
Preview any moment with `?voyage-now=2027-07-04T21:00` on the page address.

Website by VIAN Web Studio.

## Everything the site needs lives in this repo

Logo, advisor photos, fonts, icons and illustrations are all stored here. Nothing loads from Wix, Elfsight, Google Fonts or a personal account, so the site keeps working no matter who graduates.

## The ship intro

First visit per browser session only, about 3 seconds, skippable (Skip button, any click or key). It never plays for visitors who have reduce-motion turned on or JavaScript off. To turn it off entirely, delete the one-line `intro-on` script in `src/build.tsx`.
