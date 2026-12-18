/*
 * Hand-drawn island art for the live voyage map (Regionals, State, Nationals).
 * Pure inline SVG in the site's style: thick ink outlines, hard offset shadows, red / black /
 * white / FBLA gold on a parchment sea chart. Nothing here moves the ship, the pirates or the
 * camera: each island keeps the exact outline, dock point and open ground that
 * src/voyage.tsx (WALK, FOCUS, SEGS) and public/main.js rely on. Only CSS animates it
 * (foam, lighthouse beam, flags, sparkles), and all of that stops under reduced motion.
 */
import type { ReactNode } from "react";

const INK = "#111111", RED = "#C8102E", GOLD = "#F2B33D", WHITE = "#ffffff";
const SAND = "#ecd8a4", SAND_DK = "#d9bd7d", GRASS = "#bfd99a", GRASS_DK = "#86ad5f", GRASS_LT = "#d6e8b4";
const SHOAL = "#d3e6dd", CONTOUR = "#bba273", STONE = "#a9adb1", STONE_LT = "#d3d6d9", WOOD = "#9a6435", WOOD_DK = "#6e4423";
const LEAF = "#4f9a4a", LEAF_DK = "#2f6b33";

/** The three island outlines (unchanged from the original map, so docking and walking spots still fit). */
export const SHAPES = {
  reg: { d: "M212 330c6-40 60-62 110-54c46 8 78 40 66 74c-12 32-70 46-118 36c-38-8-64-28-58-56z", c: [300, 332] as const },
  st: { d: "M470 200c10-60 90-84 160-64c60 16 80 70 50 104c-34 38-130 44-180 16c-24-14-34-34-30-56z", c: [580, 196] as const },
  nat: { d: "M758 318c8-46 84-66 134-44c44 20 44 76 4 96c-46 22-120 14-136-22c-4-10-4-20-2-30z", c: [845, 325] as const },
};

/** transform that scales a shape about its centre (and nudges it) */
export const about = ([cx, cy]: readonly [number, number], k: number, dy = 0) =>
  `translate(${cx} ${cy + dy}) scale(${k}) translate(${-cx} ${-cy})`;

/** Water, foam, shadow, beach and grass for one island; props go on top. */
function Ground({ d, c, grass = .8, grassDy = -4, sea = 1.17, seaDy = 0, children }: { d: string; c: readonly [number, number]; grass?: number; grassDy?: number; sea?: number; seaDy?: number; children?: ReactNode }) {
  const line = sea + .07;
  return (
    <g className="vy-isle">
      <path d={d} transform={about(c, sea, seaDy)} fill={SHOAL} opacity=".85" />
      {/* dotted depth line, like a real sea chart (dots, so it never looks like the dashed route) */}
      <path d={d} transform={about(c, line, seaDy)} fill="none" stroke={CONTOUR} strokeWidth={2.6 / line} strokeDasharray={`0 ${6 / line}`} strokeLinecap="round" />
      <path d={d} transform={about(c, 1.075)} className="vy-foam" fill="none" stroke={WHITE} strokeWidth={4 / 1.075} strokeLinecap="round" />
      <path d={d} transform="translate(6 7)" fill={INK} />
      <path d={d} fill={SAND} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d={d} transform={about(c, (1 + grass) / 2, grassDy / 2)} fill="none" stroke={SAND_DK} strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" />
      <path d={d} transform={about(c, grass, grassDy)} fill={GRASS} stroke={INK} strokeWidth={2.6 / grass} strokeLinejoin="round" />
      <path d={d} transform={about(c, grass * .78, grassDy - 6)} fill={GRASS_LT} opacity=".7" />
      {children}
    </g>
  );
}

function Tufts({ at }: { at: [number, number][] }) {
  return (
    <g fill="none" stroke={GRASS_DK} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {at.map(([x, y], i) => <path key={i} d={`M${x - 2.6} ${y}q-.5-3.2-2.2-5.2M${x} ${y}q.2-3.6-.4-6.4M${x + 2.6} ${y}q.5-3.2 2.2-5.2`} />)}
    </g>
  );
}

function Flowers({ at }: { at: [number, number, string][] }) {
  return <g stroke={INK} strokeWidth=".9">{at.map(([x, y, f], i) => <circle key={i} cx={x} cy={y} r="1.9" fill={f} />)}</g>;
}

function Palm({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  const fronds = [-150, -105, -60, -15, 30, 75, 160];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="2" cy="1" rx="11" ry="3.6" fill={INK} opacity=".18" />
      <path d="M-2 0C-1 -10 1 -19 6 -27L10 -26C6 -18 4 -9 4 0Z" fill={WOOD} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M-1.4 -7h5M-.6 -14h5M1.2 -21h5" stroke={WOOD_DK} strokeWidth="1.4" strokeLinecap="round" />
      <g transform="translate(8 -27)">
        {fronds.map((a, i) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 0C6 -5 14 -5 21 1C14 1 7 3 0 0Z" fill={i % 2 ? LEAF : LEAF_DK} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
          </g>
        ))}
        <circle cx="-2" cy="2.5" r="2.6" fill={WOOD_DK} stroke={INK} strokeWidth="1.2" />
        <circle cx="2.6" cy="3" r="2.6" fill={WOOD_DK} stroke={INK} strokeWidth="1.2" />
      </g>
    </g>
  );
}

function Rock({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-11 4C-13 -2 -8 -9 -1 -10C6 -11 12 -6 12 0C12 5 5 7 -1 7C-6 7 -10 6 -11 4Z" fill={STONE} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-6 -4C-4 -7 1 -8 4 -6" fill="none" stroke={STONE_LT} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

function Pier({ x, y, r = 0, len = 34 }: { x: number; y: number; r?: number; len?: number }) {
  const planks = Array.from({ length: Math.floor(len / 6) }, (_, i) => -len + 4 + i * 6);
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x={-len} y="-5" width={len + 6} height="11" fill={INK} transform="translate(3 3)" />
      <rect x={-len} y="-5" width={len + 6} height="11" rx="1.5" fill={WOOD} stroke={INK} strokeWidth="2.2" />
      <path d={planks.map((px) => `M${px} -5v11`).join("")} stroke={WOOD_DK} strokeWidth="1.3" />
      {[-len - 1, -len / 2].map((px) => <circle key={px} cx={px} cy="7" r="2.8" fill={WOOD_DK} stroke={INK} strokeWidth="1.5" />)}
    </g>
  );
}

function Crates({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
      <rect x="-10" y="-9" width="11" height="10" fill={WOOD} />
      <path d="M-10 -9l11 10M1 -9l-11 10" stroke={WOOD_DK} strokeWidth="1.2" />
      <rect x="2" y="-7" width="9" height="8" fill="#b57a45" />
      <ellipse cx="-4" cy="-13" rx="5" ry="2.4" fill={WOOD_DK} />
      <path d="M-9 -13v-1M1 -13v-1" />
    </g>
  );
}

/* ---------------- Regionals: lighthouse cove ---------------- */
function Lighthouse({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* sweeping beam and lamp glow (behind the tower) */}
      <g className="vy-sweep"><path className="vy-beam" d="M2 -61L74 -82V-40Z" fill={GOLD} opacity=".55" /></g>
      <circle className="vy-glow" cy="-61" r="13" fill={GOLD} opacity=".35" />
      <ellipse cx="2" cy="1" rx="19" ry="6" fill={INK} opacity=".2" />
      <path d="M-17 1C-18 -5 -10 -8 0 -8C10 -8 18 -5 17 1C14 5 -14 5 -17 1Z" fill={STONE} stroke={INK} strokeWidth="2.4" />
      <path d="M-11 -4L-7 -52H7L11 -4Z" fill={WHITE} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M-10.2 -14L-9.4 -24H9.4L10.2 -14Z" fill={RED} />
      <path d="M-8.6 -34L-8 -42H8L8.6 -34Z" fill={RED} />
      <path d="M-11 -4L-7 -52H7L11 -4Z" fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M-3.4 -4v-7a3.4 3.4 0 0 1 6.8 0v7z" fill={INK} />
      <circle cy="-29" r="2.2" fill={INK} />
      <rect x="-12" y="-56" width="24" height="5" rx="1" fill={INK} />
      <path d="M-10 -56v-3M-5 -56v-3M0 -56v-3M5 -56v-3M10 -56v-3" stroke={INK} strokeWidth="1.4" />
      <rect x="-6.5" y="-68" width="13" height="12" fill={GOLD} stroke={INK} strokeWidth="2.4" />
      <path d="M0 -68v12M-6.5 -62h13" stroke={INK} strokeWidth="1.3" />
      <path d="M-9 -68Q0 -81 9 -68Z" fill={INK} />
      <circle cy="-78" r="2" fill={RED} stroke={INK} strokeWidth="1" />
    </g>
  );
}

function Regionals() {
  const { d, c } = SHAPES.reg;
  return (
    <Ground d={d} c={c}>
      {/* sandy footpath from the pier to the lighthouse */}
      <path d="M232 326C262 336 300 320 340 330" fill="none" stroke={SAND} strokeWidth="7" strokeLinecap="round" />
      <path d="M232 326C262 336 300 320 340 330" fill="none" stroke={SAND_DK} strokeWidth="1.4" strokeDasharray="1 6" strokeLinecap="round" />
      <Tufts at={[[256, 312], [304, 302], [284, 340], [332, 360], [258, 362], [306, 372], [344, 300]]} />
      <Flowers at={[[272, 304, RED], [278, 308, GOLD], [326, 368, WHITE], [248, 340, RED], [352, 352, GOLD]]} />
      <Pier x={236} y={328} r={-10} len={36} />
      <Rock x={382} y={334} s={.75} />
      <Rock x={372} y={372} s={.55} />
      <Rock x={224} y={354} s={.6} />
      <Palm x={326} y={290} s={.9} />
      <Palm x={240} y={366} s={.8} flip />
      <Palm x={364} y={364} s={.75} />
      <Lighthouse x={354} y={326} />
    </Ground>
  );
}

/* ---------------- State: harbor with the convention hall ---------------- */
function Hall({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      {[-46, 46].map((fx, i) => (
        <g key={fx}>
          <path d={`M${fx} 0V-48`} stroke={INK} strokeWidth="2.4" />
          <path className="vy-flag" d={`M${fx + 1} -48h18l-5 6l5 6h-18z`} fill={i ? RED : GOLD} stroke={INK} strokeWidth="1.5" />
        </g>
      ))}
      <rect x="-40" y="-36" width="80" height="40" fill={INK} transform="translate(4 4)" />
      {/* dome on a drum */}
      <rect x="-12" y="-60" width="24" height="12" fill={WHITE} stroke={INK} strokeWidth="2.4" />
      <path d="M-8 -60v12M0 -60v12M8 -60v12" stroke={INK} strokeWidth="1.3" />
      <path d="M-14 -60a14 12 0 0 1 28 0z" fill={GOLD} stroke={INK} strokeWidth="2.6" />
      <path d="M-5 -66q5 -5 10 0" fill="none" stroke="#fff3c9" strokeWidth="2" strokeLinecap="round" />
      <path d="M0 -72v-6" stroke={INK} strokeWidth="2" /><circle cy="-79" r="2.4" fill={GOLD} stroke={INK} strokeWidth="1.2" />
      {/* hall */}
      <rect x="-38" y="-34" width="76" height="32" fill={WHITE} stroke={INK} strokeWidth="3" />
      <path d="M-30 -30v26M-19 -30v26M-8 -30v26M8 -30v26M19 -30v26M30 -30v26" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M-5 -2v-13h10v13z" fill={RED} stroke={INK} strokeWidth="2" />
      <path d="M-44 -34H44L0 -52Z" fill={RED} stroke={INK} strokeWidth="3" />
      <circle cy="-40" r="3.4" fill={GOLD} stroke={INK} strokeWidth="1.4" />
      <rect x="-42" y="-3" width="84" height="5" fill={STONE_LT} stroke={INK} strokeWidth="2.2" />
      <rect x="-46" y="2" width="92" height="5" fill={STONE_LT} stroke={INK} strokeWidth="2.2" />
    </g>
  );
}

function State() {
  const { d, c } = SHAPES.st;
  const plateau = "M570 176C578 150 640 140 676 154C694 164 696 194 680 206C656 216 602 216 580 208C568 202 564 188 570 176Z";
  return (
    <Ground d={d} c={c} grass={.82} sea={1.1} seaDy={5}>
      {/* raised hill with a cliff face, the hall stands on top */}
      <path d={plateau} transform="translate(0 10)" fill="#b78a57" stroke={INK} strokeWidth="2.6" />
      <path d="M584 222v-8M600 224v-9M616 225v-9M632 225v-9M648 224v-9M664 221v-9M678 214v-8" stroke="#7f5a33" strokeWidth="2" strokeLinecap="round" />
      <path d={plateau} fill="#cde3a6" stroke={INK} strokeWidth="2.6" />
      <Tufts at={[[520, 196], [548, 228], [504, 214], [590, 246], [624, 240], [536, 176], [660, 232], [598, 162]]} />
      <Flowers at={[[514, 206, RED], [520, 204, GOLD], [560, 252, WHITE], [652, 240, RED], [588, 168, GOLD]]} />
      {/* harbor: two jetties, crates and a barrel */}
      <Pier x={492} y={250} r={8} len={36} />
      <Pier x={486} y={226} r={-6} len={22} />
      <Crates x={500} y={214} />
      <Rock x={616} y={248} s={.7} />
      <Rock x={694} y={210} s={.6} />
      <Rock x={480} y={186} s={.55} />
      <Palm x={512} y={176} s={.85} flip />
      <Palm x={548} y={160} s={.8} />
      <Palm x={676} y={236} s={.8} />
      <Hall x={630} y={198} />
    </Ground>
  );
}

/* ---------------- Nationals: treasure island with the trophy tower ---------------- */
function Sparkle({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="vy-twinkle" style={{ animationDelay: `${delay}s` }} d="M0 -7L1.6 -1.6L7 0L1.6 1.6L0 7L-1.6 1.6L-7 0L-1.6 -1.6Z" fill="#fff6c8" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
    </g>
  );
}

function Trophy({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      {/* flag pole behind the cup */}
      <path d="M0 -40V-92" stroke={INK} strokeWidth="2.6" />
      <path className="vy-flag" d="M1 -92h24l-7 8l7 8h-24z" fill={RED} stroke={INK} strokeWidth="1.5" />
      <path d="M0 -98l2.4 5h5.4l-4.4 3.4l1.7 5.4l-5.1-3.3l-5.1 3.3l1.7-5.4l-4.4-3.4h5.4z" fill={GOLD} stroke={INK} strokeWidth="1.2" />
      {/* stone tower */}
      <rect x="-22" y="-16" width="44" height="18" fill={INK} transform="translate(4 4)" />
      <rect x="-22" y="-16" width="44" height="18" fill={STONE} stroke={INK} strokeWidth="2.6" />
      <path d="M-22 -7H22M-11 -16v9M5 -16v9M13 -7v9M-3 -7v9M-17 -7v9" stroke="#7e8387" strokeWidth="1.3" />
      <rect x="-15" y="-28" width="30" height="12" fill={STONE_LT} stroke={INK} strokeWidth="2.4" />
      <path d="M-15 -22H15M-5 -28v6M7 -28v6M1 -22v6M-9 -22v6M11 -22v6" stroke="#8d9296" strokeWidth="1.1" />
      {/* gold cup */}
      <path d="M-10 -29H10L7 -33H-7Z" fill={GOLD} stroke={INK} strokeWidth="2" />
      <rect x="-3" y="-41" width="6" height="8" fill={GOLD} stroke={INK} strokeWidth="2" />
      <path d="M-15 -66C-24 -66 -26 -52 -10 -48M15 -66C24 -66 26 -52 10 -48" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M-15 -66C-24 -66 -26 -52 -10 -48M15 -66C24 -66 26 -52 10 -48" fill="none" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-16 -68H16C16 -50 8 -41 0 -41C-8 -41 -16 -50 -16 -68Z" fill={GOLD} stroke={INK} strokeWidth="2.6" />
      <path d="M-9 -63C-9 -54 -6 -49 -2 -47" fill="none" stroke="#fff3c9" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M0 -62l1.6 3.2h3.5l-2.8 2.2l1.1 3.4l-3.4-2.1l-3.4 2.1l1.1-3.4l-2.8-2.2h3.5z" fill={RED} stroke={INK} strokeWidth=".9" />
      <Sparkle x={-26} y={-72} s={.9} />
      <Sparkle x={24} y={-78} s={.7} delay={.6} />
      <Sparkle x={28} y={-44} s={.6} delay={1.1} />
    </g>
  );
}

function Chest({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeLinejoin="round">
      <ellipse cx="1" cy="3" rx="15" ry="3.4" fill={INK} opacity=".2" />
      <path d="M-11 -10L-9 -20H9L11 -10Z" fill={WOOD_DK} stroke={INK} strokeWidth="2" />
      <path d="M-9 -11C-6 -17 6 -17 9 -11Z" fill={GOLD} stroke={INK} strokeWidth="1.4" />
      <circle cx="-4" cy="-13" r="1.6" fill="#fff3c9" /><circle cx="3" cy="-14" r="1.4" fill="#fff3c9" />
      <rect x="-12" y="-11" width="24" height="13" rx="1.5" fill={WOOD} stroke={INK} strokeWidth="2.2" />
      <path d="M-12 -6H12" stroke={GOLD} strokeWidth="2.4" />
      <path d="M-12 -11v13M12 -11v13" stroke={GOLD} strokeWidth="2" />
      <rect x="-2.4" y="-8" width="4.8" height="5" fill={GOLD} stroke={INK} strokeWidth="1.2" />
      <g fill={GOLD} stroke={INK} strokeWidth="1"><ellipse cx="16" cy="1" rx="3.2" ry="1.6" /><ellipse cx="19" cy="-1" rx="3.2" ry="1.6" /><ellipse cx="-15" cy="1.6" rx="3.2" ry="1.6" /></g>
    </g>
  );
}

function Nationals() {
  const { d, c } = SHAPES.nat;
  return (
    <Ground d={d} c={c} grass={.66} grassDy={-10}>
      {/* X marks the spot */}
      <g transform="translate(828 366)" strokeLinecap="round">
        <path d="M-8 -6L8 6M8 -6L-8 6" stroke={INK} strokeWidth="8" />
        <path d="M-8 -6L8 6M8 -6L-8 6" stroke={RED} strokeWidth="4.4" />
      </g>
      <path d="M770 344C784 360 802 368 818 366" fill="none" stroke={RED} strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
      <Tufts at={[[818, 296], [848, 304], [830, 324], [868, 318], [812, 330]]} />
      <Flowers at={[[838, 296, RED], [844, 300, GOLD], [858, 330, WHITE]]} />
      <Pier x={770} y={344} r={10} len={34} />
      <Rock x={916} y={316} s={.65} />
      <Rock x={772} y={368} s={.55} />
      <Rock x={900} y={372} s={.5} />
      <Palm x={790} y={298} s={.85} flip />
      <Palm x={914} y={352} s={.8} />
      <Palm x={850} y={290} s={.7} />
      <Chest x={872} y={364} />
      <Trophy x={888} y={326} />
    </Ground>
  );
}

/** All three conference islands, drawn in map order. */
export function Islands() {
  return (
    <g className="vy-islands">
      <Regionals />
      <State />
      <Nationals />
    </g>
  );
}
