/*
 * Static build: renders every page to plain HTML in dist/ and copies public/ beside it.
 *   pnpm build        → dist/ (deploy this folder: GitHub Pages, Netlify, anywhere static)
 * Content lives in src/content/site.ts; edit it and rebuild.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { applySheet } from "./sheet";
import { conf } from "./content/conf";
import { voyage } from "./content/voyage";

/* Cache-busting: each page links style.css?v=<hash of its contents>, so after an update
   browsers fetch the new file at once instead of pairing new pages with an old cached one. */
const ver = (f: string) => createHash("sha1").update(readFileSync(new URL(`../public/${f}`, import.meta.url))).digest("hex").slice(0, 8);

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");

type Meta = { file: string; title: string; description: string };
// The Sheet is read first; pages are imported after, so everything they compute sees this year's values.
await applySheet();
const home = await import("./pages/home");
const rlcPage = await import("./pages/rlc");
const compete = await import("./pages/compete");
const inner = await import("./pages/inner");
const pages: [Meta, () => ReactElement][] = [
  [home.meta, home.default], [rlcPage.meta, rlcPage.default], [compete.meta, compete.default], [inner.aboutMeta, inner.About],
  [inner.joinMeta, inner.Join], [inner.judgeMeta, inner.Judge], [inner.contactMeta, inner.Contact], [inner.notFoundMeta, inner.NotFound],
];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function doc(m: Meta, body: string) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(m.title)}</title>
<meta name="claude:search" content="The website of the Pewaukee High School chapter of Future Business Leaders of America, themed for the Pewaukee Pirates in red, black and gold. Visitors browse competitive events, read about the Region 7 Leadership Conference the chapter hosts, and sign up to join or to judge. Bold illustrated pages with a pirate ship whose sails are a bar chart, a sea-chart route map, a conference pass and animated counters. A school club and student organization website.">
<meta name="description" content="${esc(m.description)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(m.title)}">
<meta property="og:description" content="${esc(m.description)}">
<meta name="theme-color" content="#C8102E">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" href="favicon-48.png" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<script>/* preload the main font when served over http(s); browsers refuse font preloads from a file opened off disk */
if (/^https?:$/.test(location.protocol)) { var l = document.createElement("link"); l.rel = "preload"; l.as = "font"; l.type = "font/woff2"; l.href = "fonts/archivo.woff2"; l.crossOrigin = ""; document.head.appendChild(l); }</script>
<link rel="stylesheet" href="fonts.css?v=${ver("fonts.css")}">
<link rel="stylesheet" href="style.css?v=${ver("style.css")}">
<script>/* first visit this session, motion allowed: play the ship intro */try{if(!sessionStorage.getItem('fbla-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro-on')}catch(e){}</script>
</head>
<body>
${body}
<script src="main.js?v=${ver("main.js")}" defer></script>
</body>
</html>
`;
}

if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, "public"), out, { recursive: true });
for (const [m, Page] of pages) {
  writeFileSync(join(out, m.file), doc(m, renderToStaticMarkup(<Page />)));
}
// The old site's volunteer page now lives at judge.html.
writeFileSync(join(out, "volunteer.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Judge at the Region 7 conference: Pewaukee FBLA</title><meta http-equiv="refresh" content="0; url=judge.html"><link rel="canonical" href="judge.html"></head><body><p>This page moved to <a href="judge.html">judge.html</a>.</p></body></html>`);
const c = conf();
console.log(`built ${pages.length} pages into dist/ · conference: ${c.hostLine}, ${c.dateText ?? "date coming soon"}`);
const v = voyage();
console.log(`season ${v.schoolYear}: ${v.stops.map((s) => `${s.title} ${s.whenLong || "(no date)"}`).join(" → ")}`);
for (const w of v.warnings) console.warn(`warning: ${w}`);
