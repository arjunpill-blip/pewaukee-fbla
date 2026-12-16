/*
 * Original illustrations for Pewaukee FBLA (Pirates red/black, ship and sea, FBLA-gold trophies).
 * All drawn here as SVG: no school or FBLA logo is reproduced.
 */
const RED = "#C8102E";
const DEEP = "#8E0A1F";
const INK = "#111111";
const CREAM = "#F7F0E1";
const GOLD = "#F2B33D";

/** A chapter mark of our own: compass ring with a bold P. */
export function Mark({ size = 44 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill={INK} />
      <circle cx="24" cy="24" r="19" fill="none" stroke={RED} strokeWidth="3" />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d="M24 1.5 26 7h-4z" fill={GOLD} transform={`rotate(${a} 24 24)`} />
      ))}
      <text x="24" y="31.5" textAnchor="middle" fontFamily="Archivo, Arial Black, sans-serif" fontWeight="900" fontSize="22" fill="#fff">P</text>
    </svg>
  );
}

/** Repeating wave band used as a section edge. */
export function WaveEdge({ color, flip = false, className = "" }: { color: string; flip?: boolean; className?: string }) {
  return (
    <svg className={`wave-edge ${flip ? "wave-edge--flip" : ""} ${className}`} viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 24c60-16 120-16 180 0s120 16 180 0 120-16 180 0 120 16 180 0 120-16 180 0 120 16 180 0 120-16 180 0 120 16 180 0v24H0z" fill={color} />
    </svg>
  );
}

const wavePath = (y: number, amp: number) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < 1280; x += 80) d += ` q20 ${-amp} 40 0 t40 0`;
  return d + ` V560 H0 Z`;
};

/** Hero: the Pirates' ship whose sails are a rising bar chart, on a sea of chart lines. */
export function ShipHero() {
  return (
    <svg className="ship-art" viewBox="0 0 640 560" role="img" aria-labelledby="ship-t">
      <title id="ship-t">A pirate ship with sails shaped like a rising bar chart, sailing under a growth line toward the sun</title>
      <g className="sun">
        <circle cx="500" cy="118" r="62" fill={GOLD} />
        <g className="sun__rays" stroke={GOLD} strokeWidth="6" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="500" y1="34" x2="500" y2="16" transform={`rotate(${i * 30} 500 118)`} />
          ))}
        </g>
      </g>
      <g className="clouds" fill="#fff" opacity=".18">
        <rect x="60" y="70" width="150" height="34" rx="17" />
        <rect x="110" y="52" width="90" height="34" rx="17" />
        <rect x="330" y="200" width="120" height="28" rx="14" />
      </g>
      {/* growth line across the sky */}
      <polyline className="growth" points="30,330 120,290 200,305 290,230 380,250 470,150 600,60" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M600 60 l-22 4 l12 16z" fill="#fff" />
      {[[120, 290], [290, 230], [470, 150]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="8" fill={RED} stroke="#fff" strokeWidth="4" />)}
      <g className="gulls" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round">
        <path d="M80 190 q10-10 20 0 q10-10 20 0" />
        <path d="M140 160 q7-7 14 0 q7-7 14 0" />
      </g>

      {/* back sea */}
      <g className="sea sea--back"><path d={wavePath(420, 10)} fill={DEEP} /></g>

      {/* the ship */}
      <g className="ship" transform="translate(140 150)">
        <g className="ship__bob">
          {/* masts */}
          <rect x="96" y="20" width="7" height="236" fill={INK} />
          <rect x="186" y="0" width="7" height="256" fill={INK} />
          <rect x="276" y="40" width="7" height="216" fill={INK} />
          {/* bar-chart sails, short → tall, each billowing */}
          <path className="sail sail--1" d="M62 166 q38-12 76 0 v74 q-38-10-76 0z" fill={CREAM} />
          <path className="sail sail--2" d="M152 96 q38-12 76 0 v144 q-38-10-76 0z" fill={CREAM} />
          <path className="sail sail--3" d="M242 58 q38-12 76 0 v182 q-38-10-76 0z" fill="#fff" />
          <rect className="sail-band" x="242" y="120" width="76" height="14" fill={RED} />
          <rect className="sail-band" x="152" y="150" width="76" height="14" fill={RED} />
          {/* pennant */}
          <g className="pennant">
            <path d="M193 4 l78 14 -78 16z" fill={GOLD} />
            <text x="200" y="24" fontFamily="Archivo, Arial Black, sans-serif" fontWeight="900" fontSize="13" fill={INK}>FBLA</text>
          </g>
          {/* hull */}
          <path d="M10 256 H370 L328 330 H52 Z" fill={INK} />
          <path d="M22 274 H356 L348 288 H30 Z" fill={RED} />
          {[90, 150, 210, 270].map((x) => <circle key={x} cx={x} cy="308" r="7" fill={CREAM} />)}
          <path d="M370 256 l52 -26" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        </g>
      </g>

      {/* front seas */}
      <g className="sea sea--mid"><path d={wavePath(470, 12)} fill={INK} opacity=".55" /></g>
      <g className="sea sea--front"><path d={wavePath(505, 14)} fill={INK} /></g>
      <g className="foam" stroke={CREAM} strokeWidth="3" strokeLinecap="round" opacity=".7">
        <path d="M40 530 h40 M180 540 h60 M380 528 h50 M520 545 h70" />
      </g>
    </svg>
  );
}

/** Compete: a three-step podium with a gold trophy and confetti. */
export function PodiumArt() {
  return (
    <svg className="spot podium-art" viewBox="0 0 240 200" role="img" aria-label="A podium with a gold trophy on the top step">
      <g className="confetti">
        {[[30, 40, RED], [60, 20, GOLD], [190, 30, RED], [210, 60, GOLD], [170, 14, INK], [44, 80, INK], [200, 100, RED]].map(([x, y, c], i) => (
          <rect key={i} x={x as number} y={y as number} width="8" height="14" rx="2" fill={c as string} transform={`rotate(${i * 37} ${x} ${y})`} />
        ))}
      </g>
      <g transform="translate(120 34)">
        <path d="M-24 0 h48 v12 c0 22-10 34-24 36-14-2-24-14-24-36z" fill={GOLD} />
        <path d="M-24 6 h-12 c0 14 8 22 16 24 M24 6 h12 c0 14-8 22-16 24" fill="none" stroke={GOLD} strokeWidth="5" />
        <rect x="-5" y="48" width="10" height="14" fill={GOLD} />
        <rect x="-18" y="62" width="36" height="8" rx="2" fill={INK} />
      </g>
      <rect x="20" y="138" width="66" height="62" fill={INK} />
      <rect x="87" y="104" width="66" height="96" fill={RED} />
      <rect x="154" y="156" width="66" height="44" fill={INK} />
      <g fill="#fff" fontFamily="Big Shoulders Display, Archivo, sans-serif" fontWeight="900" fontSize="30" textAnchor="middle">
        <text x="53" y="176">2</text><text x="120" y="146">1</text><text x="187" y="190">3</text>
      </g>
    </svg>
  );
}

/** Lead: a ship's helm. */
export function HelmArt() {
  return (
    <svg className="spot helm-art" viewBox="0 0 240 200" role="img" aria-label="A ship's wheel">
      <g className="helm" transform="translate(120 100)">
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 45})`}>
            <rect x="-5" y="-92" width="10" height="34" rx="5" fill={INK} />
            <rect x="-3" y="-60" width="6" height="40" fill={INK} />
          </g>
        ))}
        <circle r="58" fill="none" stroke={RED} strokeWidth="12" />
        <circle r="58" fill="none" stroke={INK} strokeWidth="3" strokeDasharray="4 10" />
        <circle r="20" fill={GOLD} stroke={INK} strokeWidth="5" />
        <circle r="6" fill={INK} />
      </g>
    </svg>
  );
}

/** Serve: a life ring, for helping others. */
export function BuoyArt() {
  return (
    <svg className="spot buoy-art" viewBox="0 0 240 200" role="img" aria-label="A red and white life ring on a rope">
      <path d="M20 30 C70 10 90 70 120 40" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeDasharray="2 9" />
      <g className="buoy" transform="translate(130 110)">
        <circle r="72" fill="#fff" stroke={INK} strokeWidth="4" />
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M-26 -63 A68 68 0 0 1 26 -63 L14 -32 A34 34 0 0 0 -14 -32 Z" fill={RED} transform={`rotate(${a + 45})`} />
        ))}
        <circle r="34" fill="var(--paper)" stroke={INK} strokeWidth="4" />
        <path d="M-12 -2 c0-10 12-12 12-2 c0-10 12-8 12 2 c0 8-12 16-12 16 s-12-8-12-16z" fill={RED} />
      </g>
    </svg>
  );
}

export function Barcode({ seed = "REGION7PEWAUKEE" }: { seed?: string }) {
  let x = 0;
  const bars: { x: number; w: number }[] = [];
  for (let i = 0; i < 46; i++) {
    const c = seed.charCodeAt(i % seed.length) + i * 7;
    const w = (c % 3) + 1;
    if (i % 2 === 0) bars.push({ x, w });
    x += w + 1;
  }
  return (
    <svg className="barcode" viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" aria-hidden="true">
      {bars.map((b, i) => <rect key={i} x={b.x} y="0" width={b.w} height="40" fill={INK} />)}
    </svg>
  );
}

/** Judge: a clipboard with a rubric being scored. */
export function ClipboardArt() {
  return (
    <svg className="spot clip-art" viewBox="0 0 320 380" role="img" aria-label="A clipboard holding a scoring rubric with stars and score bars">
      <rect x="20" y="30" width="280" height="340" rx="18" fill={INK} />
      <rect x="40" y="60" width="240" height="292" rx="8" fill="#fff" />
      <rect x="110" y="16" width="100" height="40" rx="10" fill={GOLD} stroke={INK} strokeWidth="5" />
      <text x="160" y="96" textAnchor="middle" fontFamily="Archivo, sans-serif" fontWeight="900" fontSize="20" fill={INK}>RUBRIC</text>
      <g fontFamily="Archivo, sans-serif" fontSize="14" fill={INK}>
        {["Delivery", "Content", "Visuals", "Q and A"].map((t, i) => (
          <g key={t} transform={`translate(60 ${126 + i * 48})`}>
            <text y="0">{t}</text>
            <rect y="10" width="200" height="12" rx="6" fill="#eee" />
            <rect className="score-bar" y="10" width={[170, 150, 186, 132][i]} height="12" rx="6" fill={i === 2 ? GOLD : RED} />
          </g>
        ))}
      </g>
      <g transform="translate(160 330)" fill={GOLD} stroke={INK} strokeWidth="2.5">
        {[-56, -28, 0, 28, 56].map((x) => (
          <path key={x} transform={`translate(${x} 0)`} d="M0 -11 3.4 -3.6 11.4 -3.4 5 1.6 7.2 9.4 0 4.8 -7.2 9.4 -5 1.6 -11.4 -3.4 -3.4 -3.6z" />
        ))}
      </g>
      <g className="pencil" transform="translate(262 250) rotate(35)">
        <rect x="-8" y="-70" width="16" height="96" fill={GOLD} stroke={INK} strokeWidth="3" />
        <rect x="-8" y="-82" width="16" height="12" fill={RED} stroke={INK} strokeWidth="3" />
        <path d="M-8 26 L0 44 L8 26z" fill={CREAM} stroke={INK} strokeWidth="3" />
      </g>
    </svg>
  );
}

/** Location: an illustrated street map with the lake and a pin on the school. Not to scale. */
export function LakeMap() {
  return (
    <svg className="lake-map" viewBox="0 0 560 380" role="img" aria-label="Illustrated map: Pewaukee Lake, Lake Street, and a red pin on Pewaukee High School. Not to scale.">
      <rect width="560" height="380" rx="18" fill="#EFE7D6" />
      <path d="M-10 40 C 80 10, 200 30, 260 70 S 420 60, 580 20 V-10 H-10Z" fill="#BFD7E0" />
      <path d="M-10 40 C 80 10, 200 30, 260 70 S 420 60, 580 20" fill="none" stroke="#9cbfcc" strokeWidth="4" />
      <text x="70" y="36" fontFamily="Archivo, sans-serif" fontStyle="italic" fontSize="18" fill="#4d7a8a">Pewaukee Lake</text>
      <g stroke="#fff" strokeWidth="18" strokeLinecap="round">
        <path d="M-10 170 C 150 150, 300 190, 580 150" />
        <path d="M120 100 L150 390" />
        <path d="M400 90 L380 390" />
        <path d="M-10 300 H580" />
      </g>
      <text x="40" y="150" fontFamily="Archivo, sans-serif" fontWeight="700" fontSize="15" fill="#5a534a" transform="rotate(-3 40 150)">Lake Street</text>
      <rect x="200" y="200" width="150" height="76" rx="6" fill="#fff" stroke={INK} strokeWidth="3" />
      <rect x="214" y="214" width="122" height="14" fill={RED} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={222 + i * 30} y="240" width="18" height="24" fill="#d6d0c4" />)}
      <g className="pin" transform="translate(275 196)">
        <path d="M0 0 C -26 -30, -26 -60, 0 -66 C 26 -60, 26 -30, 0 0Z" fill={RED} stroke={INK} strokeWidth="3" />
        <circle cy="-42" r="10" fill="#fff" />
      </g>
      <text x="275" y="300" textAnchor="middle" fontFamily="Archivo, sans-serif" fontWeight="800" fontSize="17" fill={INK}>Pewaukee High School</text>
    </svg>
  );
}

/** 404: a compass that can't settle. */
export function LostCompass() {
  return (
    <svg className="lost" viewBox="0 0 240 240" role="img" aria-label="A compass with a spinning needle">
      <circle cx="120" cy="120" r="110" fill="#fff" stroke={INK} strokeWidth="8" />
      <circle cx="120" cy="120" r="92" fill="none" stroke={RED} strokeWidth="4" strokeDasharray="3 9" />
      {["N", "E", "S", "W"].map((l, i) => (
        <text key={l} x="120" y="46" textAnchor="middle" fontFamily="Archivo, sans-serif" fontWeight="900" fontSize="22" fill={INK} transform={`rotate(${i * 90} 120 120)`}>{l}</text>
      ))}
      <g className="lost__needle">
        <path d="M120 50 L134 120 L120 190 L106 120Z" fill={INK} />
        <path d="M120 50 L134 120 L106 120Z" fill={RED} />
      </g>
      <circle cx="120" cy="120" r="10" fill={GOLD} stroke={INK} strokeWidth="4" />
    </svg>
  );
}

/** First-visit intro: the ship sails in from the right, raises the Pewaukee FBLA flag, then the scene lifts away. */
export function IntroScene() {
  const waves = (y: number, amp: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < 2400; x += 120) d += ` q30 ${-amp} 60 0 t60 0`;
    return d + ` V800 H0 Z`;
  };
  return (
    <svg className="intro__svg" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="intro-sky" cx="70%" cy="20%" r="90%">
          <stop offset="0" stopColor="#E3243F" />
          <stop offset=".5" stopColor={RED} />
          <stop offset="1" stopColor={DEEP} />
        </radialGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#intro-sky)" />
      <g className="intro__sun">
        <circle cx="930" cy="150" r="70" fill={GOLD} />
        <g stroke={GOLD} strokeWidth="7" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1="930" y1="58" x2="930" y2="38" transform={`rotate(${i * 30} 930 150)`} />)}
        </g>
      </g>
      <g className="intro__sea intro__sea--back"><path d={waves(520, 12)} fill={DEEP} /></g>

      {/* the ship, bow to the left, sailing in from the right */}
      <g className="intro__ship">
        <g className="intro__bob">
          <g className="intro__fit"><g transform="translate(600 500)">
            <rect x="-94" y="-250" width="8" height="250" fill={INK} />
            <rect x="-4" y="-330" width="8" height="330" fill={INK} />
            <rect x="86" y="-270" width="8" height="270" fill={INK} />
            <path d="M-128 -150 q38-12 76 0 v130 q-38-10-76 0z" fill={CREAM} />
            <path d="M-38 -215 q38-12 76 0 v195 q-38-10-76 0z" fill="#fff" />
            <path d="M52 -180 q38-12 76 0 v160 q-38-10-76 0z" fill={CREAM} />
            <rect x="-38" y="-130" width="76" height="16" fill={RED} />
            <rect x="52" y="-100" width="76" height="16" fill={RED} />
            {/* the flag that gets raised */}
            <g className="intro__flag">
              <g className="intro__flagcloth">
                <path d="M4 -326 H262 l-18 30 l18 30 H4z" fill={GOLD} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
                <text x="122" y="-287" textAnchor="middle" fontFamily="Archivo, Arial Black, sans-serif" fontWeight="900" fontSize="25" fill={INK}>PEWAUKEE FBLA</text>
              </g>
            </g>
            <path d="M-210 0 H200 L164 80 H-160 Z" fill={INK} />
            <path d="M-196 18 H188 L180 34 H-186 Z" fill={RED} />
            {[-110, -40, 30, 100].map((x) => <circle key={x} cx={x} cy="56" r="9" fill={CREAM} />)}
            <path d="M-210 0 L-272 -34" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          </g></g>
        </g>
      </g>

      <g className="intro__sea intro__sea--mid"><path d={waves(560, 14)} fill={INK} opacity=".55" /></g>
      <g className="intro__sea intro__sea--front"><path d={waves(600, 16)} fill={INK} /></g>
    </svg>
  );
}

/** Location card for a host school other than ours: streets, a pin, the school's name. Not to scale. */
export function TownMap({ school, city }: { school: string; city: string }) {
  return (
    <svg className="lake-map" viewBox="0 0 560 380" role="img" aria-label={`Illustrated map with a red pin on ${school} in ${city}. Not to scale.`}>
      <rect width="560" height="380" rx="18" fill="#EFE7D6" />
      <path d="M380 -10 C 360 80, 470 120, 580 110 V-10Z" fill="#cfe0b6" />
      <g stroke="#fff" strokeWidth="18" strokeLinecap="round">
        <path d="M-10 120 C 160 100, 340 150, 580 130" />
        <path d="M170 -10 L140 390" />
        <path d="M430 150 L460 390" />
        <path d="M-10 320 H580" />
      </g>
      <text x="30" y="104" fontFamily="Archivo, sans-serif" fontWeight="700" fontSize="15" fill="#5a534a">{city}</text>
      <rect x="215" y="190" width="150" height="76" rx="6" fill="#fff" stroke={INK} strokeWidth="3" />
      <rect x="229" y="204" width="122" height="14" fill={INK} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={237 + i * 30} y="230" width="18" height="24" fill="#d6d0c4" />)}
      <g className="pin pin--b" transform="translate(290 186)">
        <path d="M0 0 C -26 -30, -26 -60, 0 -66 C 26 -60, 26 -30, 0 0Z" fill={RED} stroke={INK} strokeWidth="3" />
        <circle cy="-42" r="10" fill="#fff" />
      </g>
      <text x="290" y="296" textAnchor="middle" fontFamily="Archivo, sans-serif" fontWeight="800" fontSize="17" fill={INK}>{school}</text>
    </svg>
  );
}
