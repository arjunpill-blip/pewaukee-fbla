/*
 * The live voyage map. The chapter's ship sails the FBLA season in real time:
 * home port (Aug 1) → Regionals → State → Nationals, docking on each conference's days,
 * then fireworks spell FBLA over the ship until the season ends on July 31.
 * Everything below is static markup; public/main.js moves it using the visitor's clock,
 * so it works the same from GitHub Pages, any host, or a file opened straight from disk.
 */
import { voyage } from "./content/voyage";
import { Islands, SHAPES, about } from "./islands";
import { calLinks } from "./calendar";
import { Icon } from "./icons";

const RED = "#C8102E", INK = "#111111", GOLD = "#F2B33D", LAND = "#cfe0b6", SAND = "#e9d6a8";

/* Map geometry, in the SVG's 1000 × 460 units. */
const HOME: [number, number] = [132, 276];
const SEGS = [
  "M132 276 C 162 300, 188 306, 214 298",
  "M214 298 C 250 288, 250 215, 320 218 S 420 222, 452 240",
  "M452 240 C 520 345, 640 405, 738 330",
];
/** where pirates step off (gangplank) and where they head on each island */
const WALK = [
  { from: [240, 304], to: [[290, 318], [318, 346], [266, 352]] },
  { from: [478, 238], to: [[540, 206], [566, 236], [524, 248]] },
  { from: [764, 330], to: [[812, 312], [840, 342], [800, 356]] },
];
/** the point the camera centres on when it zooms in at each island */
const FOCUS = [[270, 340], [540, 200], [810, 340]];

/** islands you can tap, with where their name labels sit */
const HITS = [
  { key: "reg", ...SHAPES.reg, label: [300, 420] },
  { key: "st", ...SHAPES.st, label: [580, 92] },
  { key: "nat", ...SHAPES.nat, label: [840, 418] },
];

const SKINS = ["#f1c7a0", "#c98a5a", "#8d5a3a", "#e3a87c"];

function Pirate({ n }: { n: number }) {
  const skin = SKINS[n % SKINS.length];
  return (
    <g className="vy-pirate" transform="translate(-100 -100)" style={{ opacity: 0 }}>
      <path d="M-4 0V-10M4 0V-10" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
      <rect x="-8" y="-25" width="16" height="17" rx="5" fill={n % 2 ? "#2b2b2b" : INK} />
      <path d="M-8 -12H8" stroke={RED} strokeWidth="3" />
      <path className="vy-arm" d="M7 -22l7 -8" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M-7 -22l-4 9" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      {/* FBLA ID card on a red lanyard */}
      <path d="M-4.5 -25L0 -18L4.5 -25" fill="none" stroke={RED} strokeWidth="1.6" />
      <rect x="-4" y="-19" width="8" height="10" rx="1.2" fill="#fff" stroke={INK} strokeWidth="1" />
      <rect x="-4" y="-19" width="8" height="2.8" fill={RED} />
      <path d="M-2.4 -13.6H2.4M-2.4 -11.4H1.2" stroke={INK} strokeWidth=".8" />
      <circle cy="-32" r="7" fill={skin} stroke={INK} strokeWidth="1.5" />
      {n % 3 === 1
        ? <path d="M-12 -35q12 -12 24 0q-12 -4 -24 0z" fill={INK} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        : <><path d="M-7 -34a7 7 0 0 1 14 0z" fill={RED} /><path d="M-7 -34l-5 3l4 1z" fill={RED} /></>}
      {n % 3 === 2 && <><path d="M-6.5 -35.5L6 -29.5" stroke={INK} strokeWidth="1" /><circle cx="2.6" cy="-31.6" r="2.3" fill={INK} /></>}
    </g>
  );
}

function Ship() {
  return (
    <g className="vy-ship" transform={`translate(${HOME[0]} ${HOME[1]})`}>
      <g className="vy-bob">
        <g className="vy-wake" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
          <path d="M-36 6h-22M-40 12h-30M-34 0h-14" />
        </g>
        {/* deck crew silhouettes */}
        <g fill={INK}><circle cx="-14" cy="-10" r="4" /><circle cx="15" cy="-10" r="4" /></g>
        <path d="M-36 -6H40L27 11H-25Z" fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <path d="M-32 -1H34" stroke={RED} strokeWidth="3" />
        <g fill={GOLD}><circle cx="-14" cy="4" r="2" /><circle cx="0" cy="4" r="2" /><circle cx="14" cy="4" r="2" /></g>
        <rect x="-2" y="-62" width="4" height="56" fill={INK} />
        <path d="M-20 -54q20 -7 40 0v28q-20 7 -40 0z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <text x="0" y="-32" textAnchor="middle" fontFamily="Archivo, sans-serif" fontWeight="900" fontSize="17" fill={RED}>P</text>
        <path className="vy-flag" d="M2 -62h20l-5 5l5 5h-20z" fill={RED} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      </g>
    </g>
  );
}

export function Voyage() {
  const v = voyage();
  const [reg, st, nat] = v.stops;
  const data = {
    seasons: v.seasons.map((s) => ({
      year: s.year, seasonStart: s.seasonStart, seasonEnd: s.seasonEnd,
      stops: s.stops.map((st) => {
        const { title, place, line, when, whenLong, start, day0, end, days } = st;
        return { title, place, line, when, whenLong, start, day0, end, days, cal: calLinks(s.year, st) };
      }),
    })),
    walk: WALK, focus: FOCUS,
  };
  // What a visitor without JavaScript sees: the next stop and its date.
  const next = v.stops.find((s) => s.end != null && s.end > v.today) ?? reg;
  const label = (x: number, y: number, s: typeof reg, i: number) => (
    <g fontFamily="Archivo, sans-serif" fill={INK} textAnchor="middle">
      <text x={x} y={y} fontWeight="800" fontSize="24">{s.label}</text>
      <text x={x} y={y + 22} fontSize="16" className="vy-place" data-i={i}>{s.place}</text>
    </g>
  );
  return (
    <figure className="vy" data-voyage={JSON.stringify(data)} data-phase="sail">
      <div className="vy-map">
        <svg viewBox="0 0 1000 460" role="img" aria-labelledby="vy-t">
          <title id="vy-t">{`Sea chart of the ${v.schoolYear} FBLA season: Pewaukee's ship sails from home port to Regionals in ${reg.place}, State in ${st.place}, and Nationals in ${nat.place}.`}</title>
          <defs>
            <linearGradient id="vy-night-g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b1530" stopOpacity=".9" />
              <stop offset="1" stopColor="#1a2440" stopOpacity=".55" />
            </linearGradient>
          </defs>
          <g className="vy-world">
            <rect width="1000" height="460" fill="#F3E6C8" />
            <g stroke="#dccaa2" strokeWidth="1.5">
              {Array.from({ length: 9 }, (_, i) => <line key={"v" + i} x1={100 + i * 100} y1="0" x2={100 + i * 100} y2="460" />)}
              {Array.from({ length: 4 }, (_, i) => <line key={"h" + i} x1="0" y1={92 + i * 92} x2="1000" y2={92 + i * 92} />)}
            </g>
            <g fill="none" stroke="#c8b183" strokeWidth="3" strokeLinecap="round">
              <path className="vy-drift" d="M380 400 q20-10 40 0 t40 0" />
              <path className="vy-drift vy-drift--b" d="M640 434 q20-10 40 0 t40 0" />
              <path className="vy-drift vy-drift--b" d="M700 120 q20-10 40 0 t40 0" />
              <path className="vy-drift" d="M380 120 q20-10 40 0 t40 0" />
              <path className="vy-drift vy-drift--b" d="M120 420 q20-10 40 0 t40 0" />
            </g>
            {/* compass rose */}
            <g transform="translate(930 72)">
              <circle r="38" fill="#fff8e8" stroke={INK} strokeWidth="3" />
              <g className="vy-needle"><path d="M0 -34L8 0L0 34L-8 0Z" fill={INK} /><path d="M-34 0L0 8L34 0L0 -8Z" fill={RED} /></g>
              <circle r="4.5" fill={GOLD} stroke={INK} strokeWidth="2" />
              <text y="-44" textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="Archivo, sans-serif" fill={INK}>N</text>
            </g>
            {/* home port */}
            <path d="M0 214C46 218 92 236 96 262C100 290 64 318 0 330Z" fill={LAND} stroke={INK} strokeWidth="4" />
            <path d="M84 268h44v8h-44z" fill={SAND} stroke={INK} strokeWidth="2.5" />
            <path d="M96 276v8M118 276v8" stroke={INK} strokeWidth="2.5" />
            <g transform="translate(40 262)"><path d="M0 0V-40" stroke={INK} strokeWidth="3" /><path className="vy-flag" d="M1 -40h22l-6 7l6 7h-22z" fill={RED} stroke={INK} strokeWidth="1.5" /></g>
            <g fontFamily="Archivo, sans-serif" fill={INK} textAnchor="middle">
              <text x="50" y="364" fontWeight="800" fontSize="20">Set sail</text>
              <text x="50" y="384" fontSize="14">Pewaukee · Aug</text>
            </g>
            {/* the three conference islands (hand-drawn art in src/islands.tsx) */}
            <Islands />
            {label(300, 420, reg, 0)}
            {label(580, 92, st, 1)}
            {label(840, 418, nat, 2)}
            {/* route: faint dashes for what's ahead, solid red for the distance sailed */}
            {SEGS.map((d, i) => <path key={"s" + i} className="vy-seg" d={d} fill="none" stroke={INK} strokeWidth="3" strokeDasharray="10 12" opacity=".35" />)}
            {SEGS.map((d, i) => <path key={"t" + i} className="vy-trail" d={d} pathLength={1} fill="none" stroke={RED} strokeWidth="5" strokeLinecap="round" style={{ strokeDasharray: "0 2", visibility: "hidden" }} />)}
            <rect className="vy-night" width="1000" height="460" fill="url(#vy-night-g)" />
            <g className="vy-crew">{[0, 1, 2].map((n) => <Pirate key={n} n={n} />)}</g>
            <Ship />
            {/* tap an island (or its name) to show that stop in the panel; keyboard users get the buttons in the panel */}
            <g className="vy-hits" aria-hidden="true">
              {HITS.map((h, i) => (
                <g key={h.key}>
                  <path className="vy-ring vy-ring--ink" data-i={i} d={h.d} transform={about(h.c, 1.2)} />
                  <path className="vy-ring" data-i={i} d={h.d} transform={about(h.c, 1.2)} />
                  <path className="vy-hit" data-pin={i} d={h.d} transform={about(h.c, 1.2)} />
                  <rect className="vy-hit" data-pin={i} x={h.label[0] - 72} y={h.label[1] - 26} width="144" height="54" rx="10" />
                </g>
              ))}
            </g>
          </g>
        </svg>
        <canvas className="vy-fx" aria-hidden="true" />
      </div>
      <figcaption className="vy-hud">
        <p className="vy-hud__kicker" data-hud="kicker">Next stop</p>
        <p className="vy-hud__title"><span className="vy-live" aria-hidden="true" /><span data-hud="title">{next.title}</span></p>
        <p className="vy-hud__sub" data-hud="sub">{next.when ? `${next.line} · ${next.whenLong}` : `${next.line}: date coming soon`}</p>
        <div className="vy-clock" aria-hidden="true">
          <span><b data-u="d">0</b><i>days</i></span>
          <span><b data-u="h">00</b><i>hrs</i></span>
          <span><b data-u="m">00</b><i>min</i></span>
          <span><b data-u="s">00</b><i>sec</i></span>
        </div>
        <p className="vy-cal" data-hud="cal" hidden>
          <span className="sr">Add to your calendar:</span>
          <a data-cal="google" href="#" target="_blank" rel="noopener"><Icon name="calendar-plus" size={15} />Google</a>
          <a data-cal="ics" href="#" download><Icon name="calendar-plus" size={15} />Apple / Outlook</a>
        </p>
        <div className="vy-pick" role="group" aria-label="Show a stop">
          <button className="vy-pick__b" type="button" data-pick="" aria-pressed="true"><span className="vy-pick__live" aria-hidden="true" />Live</button>
          {v.stops.map((s, i) => <button key={s.title} className="vy-pick__b" type="button" data-pick={i} aria-pressed="false">{s.label}</button>)}
        </div>
        <p className="sr" aria-live="polite" data-hud="sr" />
      </figcaption>
    </figure>
  );
}

/** The three stops with this season's dates, for a list beside or under the map. */
export function seasonStops() {
  const v = voyage();
  return v.stops.map((s) => ({ ...s, until: new Date(v.seasonEnd).toISOString(), cal: calLinks(v.year, s) }));
}
