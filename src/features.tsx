/*
 * Student tools: the "Find your treasure" event quiz, the saved-events treasure chest (wishlist),
 * star buttons and "Add to calendar" menus. Markup only; public/main.js brings them to life.
 * Without JavaScript the quiz and stars stay hidden and a short note points to the event list,
 * so nothing half-works. Calendar menus are plain links and work everywhere.
 */
import type { ReactNode } from "react";
import { Icon } from "./icons";
import { site } from "./content/site";
import type { Cal } from "./calendar";

const INK = "#111111", RED = "#C8102E", GOLD = "#F2B33D", WOOD = "#9a6435", WOOD_DK = "#6e4423", GOLD_LT = "#fff3c9";

/* ---------------- add to calendar ---------------- */

/** A small dropdown (a native <details>, so it works without JavaScript) with Google and .ics links. */
export function CalMenu({ cal, what, dark = false }: { cal: Cal | null; what: string; dark?: boolean }) {
  if (!cal) return null;
  return (
    <details className={`cal${dark ? " cal--dark" : ""}`}>
      <summary aria-label={`Add to calendar: ${what}`}><Icon name="calendar-plus" size={17} /><span>Add to calendar</span></summary>
      <div className="cal__menu">
        <a href={cal.google} target="_blank" rel="noopener"><Icon name="external-link" size={16} />Google Calendar</a>
        <a href={cal.ics} download><Icon name="download" size={16} />Apple, Outlook &amp; others</a>
      </div>
    </details>
  );
}

/* ---------------- stars and chests ---------------- */

/** Save / unsave one event (hidden until JavaScript runs). */
export function Star({ name }: { name: string }) {
  return (
    <button className="star" type="button" data-star={name} aria-pressed="false" aria-label={`Save ${name} to my list`}>
      <Icon name="star" size={22} />
    </button>
  );
}

/** Small treasure chest, used on the floating button and in the list panel. */
export function ChestMini({ className = "" }: { className?: string }) {
  return (
    <svg className={`chest-mini ${className}`} viewBox="0 0 48 40" aria-hidden="true">
      <path d="M6 18V13a9 8 0 0 1 9-8H33a9 8 0 0 1 9 8v5Z" fill={WOOD_DK} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M6 18H42V33a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3Z" fill={WOOD} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M14 5.5V36M34 5.5V36" stroke={GOLD} strokeWidth="3" />
      <rect x="20" y="15" width="8" height="9" rx="1.5" fill={GOLD} stroke={INK} strokeWidth="2" />
      <circle cx="24" cy="19.5" r="1.4" fill={INK} />
    </svg>
  );
}

/** Big chest for the quiz result: the lid swings open and light pours out (CSS animates it). */
function ChestArt() {
  return (
    <svg className="qz-chest" viewBox="0 0 200 170" aria-hidden="true">
      <g transform="translate(100 92)">
        <g className="qz-chest__rays">
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0L-9 -88H9Z" fill={GOLD} opacity={i % 2 ? .35 : .6} transform={`rotate(${i * 30})`} />)}
        </g>
      </g>
      <ellipse cx="100" cy="156" rx="70" ry="9" fill={INK} opacity=".18" />
      {/* coins spilling over the rim */}
      <g className="qz-chest__gold" stroke={INK} strokeWidth="2">
        <path d="M44 92C52 70 80 64 100 64C120 64 148 70 156 92Z" fill={GOLD} />
        <circle cx="74" cy="78" r="7" fill={GOLD} /><circle cx="100" cy="70" r="7" fill={GOLD} /><circle cx="124" cy="77" r="7" fill={GOLD} />
        <path d="M86 70l3 -10l5 8z" fill="#e33a52" /><circle cx="112" cy="66" r="4.4" fill="#fff" />
      </g>
      <path d="M40 92H160V146a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8Z" fill={WOOD} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M40 112H160M40 132H160" stroke={WOOD_DK} strokeWidth="2.4" />
      <path d="M62 92V154M138 92V154" stroke={GOLD} strokeWidth="9" />
      <path d="M62 92V154M138 92V154" stroke={INK} strokeWidth="9" strokeDasharray="0 15" strokeLinecap="round" opacity=".5" />
      <rect x="88" y="98" width="24" height="26" rx="4" fill={GOLD} stroke={INK} strokeWidth="3.4" />
      <path d="M100 107v8" stroke={INK} strokeWidth="4" strokeLinecap="round" /><circle cx="100" cy="106" r="3.6" fill={INK} />
      <g className="qz-chest__lid">
        <path d="M40 92V74a26 22 0 0 1 26-22H134a26 22 0 0 1 26 22V92Z" fill={WOOD_DK} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M62 52.5V92M138 52.5V92" stroke={GOLD} strokeWidth="9" />
        <path d="M52 66q20-8 40-6" fill="none" stroke="#a87a50" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g className="qz-chest__spark" fill={GOLD_LT} stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
        <path d="M30 40l3 8l8 3l-8 3l-3 8l-3 -8l-8 -3l8 -3z" /><path d="M170 30l2.4 6l6 2.4l-6 2.4l-2.4 6l-2.4 -6l-6 -2.4l6 -2.4z" /><path d="M160 112l2 5l5 2l-5 2l-2 5l-2 -5l-5 -2l5 -2z" />
      </g>
    </svg>
  );
}

/** The clue trail across the top of the quiz: five stops, a ship that sails along, and the chest at the end. */
function Trail() {
  const xs = [44, 148, 252, 356, 460];
  return (
    <svg className="qz-trail" viewBox="0 0 600 84" aria-hidden="true">
      <path d="M20 52C70 22 100 72 148 50S230 20 252 46S330 76 356 50S430 20 460 46S530 70 560 44" fill="none" stroke={INK} strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" opacity=".45" />
      <path className="qz-trail__done" d="M20 52C70 22 100 72 148 50S230 20 252 46S330 76 356 50S430 20 460 46S530 70 560 44" pathLength={100} fill="none" stroke={RED} strokeWidth="4.5" />
      {xs.map((x, i) => {
        const y = [50, 50, 46, 50, 46][i];
        return (
          <g key={x} className="qz-stop" data-stop={i} transform={`translate(${x} ${y})`}>
            <circle r="15" fill="#fff8e8" stroke={INK} strokeWidth="3" />
            <text y="6" textAnchor="middle" fontFamily="Big Shoulders Display, Archivo, sans-serif" fontWeight="900" fontSize="18" fill={INK}>{i + 1}</text>
            <g className="qz-stop__x"><path d="M-9 -9L9 9M9 -9L-9 9" stroke={INK} strokeWidth="8" strokeLinecap="round" /><path d="M-9 -9L9 9M9 -9L-9 9" stroke={RED} strokeWidth="4.4" strokeLinecap="round" /></g>
          </g>
        );
      })}
      <g transform="translate(560 44) scale(.62)"><ChestBody /></g>
      <g className="qz-ship" style={{ transform: "translate(44px, 0px)" }}>
        <g className="qz-bob"><g transform="translate(0 22) scale(.62)">
          <path d="M-30 -6H32L22 9H-21Z" fill={INK} />
          <path d="M-26 -1H28" stroke={RED} strokeWidth="3" />
          <rect x="-2" y="-52" width="4" height="46" fill={INK} />
          <path d="M-17 -45q17 -6 34 0v24q-17 6 -34 0z" fill="#fff" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <text x="0" y="-26" textAnchor="middle" fontFamily="Archivo, sans-serif" fontWeight="900" fontSize="15" fill={RED}>P</text>
          <path d="M2 -52h17l-4 4l4 4h-17z" fill={RED} stroke={INK} strokeWidth="1.4" />
        </g></g>
      </g>
    </svg>
  );
}

function ChestBody() {
  return (
    <g transform="translate(-24 -26)">
      <path d="M6 20V14a10 9 0 0 1 10-9H32a10 9 0 0 1 10 9v6Z" fill={WOOD_DK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M6 20H42V36a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3Z" fill={WOOD} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M14 5V39M34 5V39" stroke={GOLD} strokeWidth="3.4" />
      <rect x="19.5" y="16" width="9" height="10" rx="1.5" fill={GOLD} stroke={INK} strokeWidth="2.2" />
    </g>
  );
}

/* ---------------- the quiz ---------------- */

type Opt = { v: string; t: string; h: string; icon?: string; big?: string; data?: string };
type Clue = { key: string; q: string; note: string; cols: 2 | 3 | 4; opts: Opt[] };

/** Career-cluster groups for clue 4 (every FBLA cluster belongs to one). */
const WORLDS: Opt[] = [
  { v: "money", t: "Money & finance", h: "Accounting, investing, banking", icon: "piggy-bank", data: "Financial Services" },
  { v: "tech", t: "Tech & code", h: "Coding, cyber, data, apps", icon: "code-xml", data: "Digital Technology" },
  { v: "design", t: "Design & media", h: "Graphics, video, journalism", icon: "palette", data: "Arts, Entertainment & Design" },
  { v: "market", t: "Marketing & sales", h: "Ads, social media, selling", icon: "megaphone", data: "Marketing & Sales" },
  { v: "biz", t: "Running a business", h: "Startups, managing, supply chain", icon: "briefcase", data: "Management & Entrepreneurship|Supply Chain & Transportation|Agriculture" },
  { v: "people", t: "People & community", h: "Service, events, law, teaching", icon: "heart-handshake", data: "Healthcare & Human Services|Public Service & Safety|Education|Hospitality, Events & Tourism|Career Ready Practice|FBLA" },
];

const CLUES: Clue[] = [
  { key: "grade", q: "What grade are you in?", note: "A few events are just for 9th and 10th graders.", cols: 4, opts: [
    { v: "9", t: "9th grade", h: "Freshman", big: "9" }, { v: "10", t: "10th grade", h: "Sophomore", big: "10" },
    { v: "11", t: "11th grade", h: "Junior", big: "11" }, { v: "12", t: "12th grade", h: "Senior", big: "12" },
  ] },
  { key: "style", q: "How do you like to show what you know?", note: "Plenty of events mix two of these. Pick your favorite.", cols: 2, opts: [
    { v: "test", t: "Ace a test", h: "Study up, then beat the clock", icon: "file-check" },
    { v: "present", t: "Present to judges", h: "Plan a pitch and deliver it", icon: "presentation" },
    { v: "live", t: "Think on my feet", h: "Role plays and interviews", icon: "messages-square" },
    { v: "build", t: "Build it ahead", h: "Make a project before the conference", icon: "hammer" },
  ] },
  { key: "crew", q: "Solo or with a crew?", note: "Team events take 2 or 3 members (one takes 4 or 5).", cols: 3, opts: [
    { v: "solo", t: "Solo", h: "Just me, my way", icon: "user-round" },
    { v: "team", t: "With a crew", h: "Team up with friends", icon: "users" },
    { v: "any", t: "Either works", h: "Show me both", icon: "shuffle" },
  ] },
  { key: "world", q: "Which world pulls you in?", note: "This picks the career cluster we look in first.", cols: 3, opts: WORLDS },
  { key: "stage", q: "Speaking in front of judges feels…", note: "Be honest. Lots of great events have no speaking at all.", cols: 3, opts: [
    { v: "love", t: "Bring it on", h: "I like the spotlight", icon: "mic" },
    { v: "ok", t: "Fine with practice", h: "Nervous, but I can do it", icon: "thumbs-up" },
    { v: "no", t: "I'd rather not", h: "Let my test or work speak", icon: "pencil" },
  ] },
];

function Option({ name, o, i }: { name: string; o: Opt; i: number }) {
  return (
    <label className={`qz-opt qz-opt--${i % 4}`}>
      <input type="radio" name={name} value={o.v} data-clusters={o.data} />
      <span className={`qz-opt__ic${o.big ? " qz-opt__ic--num" : ""}`}>{o.big ?? <Icon name={o.icon!} size={26} />}</span>
      <span className="qz-opt__t">{o.t}</span>
      <span className="qz-opt__h">{o.h}</span>
      <span className="qz-opt__tick" aria-hidden="true"><Icon name="check" size={16} /></span>
    </label>
  );
}

/** Five clues on a treasure map, then the events that fit. Results come from the event cards on the page. */
export function Quiz() {
  return (
    <div className="qz reveal" id="quiz-card">
      <noscript><p className="qz-nojs">The quiz needs JavaScript. You can still browse <a href="#events">every event below</a>.</p></noscript>
      <form className="qz-form" data-quiz noValidate>
        <div className="qz-top">
          <Trail />
          <p className="qz-count" aria-live="polite" data-qz-count>Clue 1 of {CLUES.length}</p>
        </div>
        {CLUES.map((c, n) => (
          <fieldset key={c.key} className="qz-step" data-step={n} hidden={n > 0}>
            <legend className="qz-q"><span className="sr">Clue {n + 1} of {CLUES.length}: </span>{c.q}</legend>
            <p className="qz-note">{c.note}</p>
            <div className={`qz-opts qz-opts--${c.cols}`}>
              {c.opts.map((o, i) => <Option key={o.v} name={`qz-${c.key}`} o={o} i={i} />)}
            </div>
          </fieldset>
        ))}
        <div className="qz-nav" data-qz-nav>
          <button className="btn btn--line" type="button" data-qz-back hidden><Icon name="arrow-left" size={18} />Back</button>
          <button className="btn btn--red btn--lg" type="submit" data-qz-next disabled>Next clue <Icon name="arrow-right" size={20} /></button>
        </div>
      </form>
      <div className="qz-done" data-qz-done hidden tabIndex={-1}>
        <div className="qz-done__head">
          <ChestArt />
          <div>
            <p className="kicker">X marks your spots</p>
            <h3 className="qz-done__t">Your treasure: <span data-qz-total>5</span> events to look at</h3>
            <p className="qz-done__lead">Picked from FBLA's official event formats and your answers. Talk them over with an advisor before you sign up.</p>
          </div>
        </div>
        <ol className="qz-res" data-qz-res />
        <div className="qz-done__btns">
          <button className="btn btn--ink" type="button" data-qz-saveall><Icon name="star" size={18} />Save all to my list</button>
          <a className="btn btn--line" href="#events" data-qz-browse>Browse every event</a>
          <button className="btn btn--text" type="button" data-qz-again><Icon name="rotate-ccw" size={18} />Take it again</button>
        </div>
      </div>
      <template data-tpl="qz-res">
        <li className="qz-r">
          <span className="qz-r__n" />
          <div className="qz-r__body">
            <b className="qz-r__t" />
            <span className="qz-r__g" />
            <span className="qz-r__why" />
          </div>
          <div className="qz-r__act">
            <Star name="" />
            <a className="qz-r__go" href="#events">See it<Icon name="arrow-right" size={16} /></a>
          </div>
        </li>
      </template>
    </div>
  );
}

/** Home page card that sends students to the quiz. */
export function QuizInvite({ href }: { href: string }) {
  return (
    <a className="qz-invite reveal" href={href}>
      <span className="qz-invite__art"><ChestArt /></span>
      <span className="qz-invite__text">
        <span className="kicker">Not sure where to start?</span>
        <span className="qz-invite__t">Find your treasure</span>
        <span className="qz-invite__d">Answer five quick clues and we'll mark the events that fit how you like to work.</span>
      </span>
      <span className="btn btn--red btn--lg qz-invite__btn">Take the quiz <Icon name="arrow-right" size={20} /></span>
    </a>
  );
}

/* ---------------- the saved-events chest ---------------- */

/** Floating "My list" button, the list panel, and the row template. Compete page only. */
export function TreasureChest({ children }: { children?: ReactNode }) {
  return (
    <>
      <button className="chest-fab" type="button" data-chest-open hidden aria-haspopup="dialog">
        <ChestMini />
        <span className="chest-fab__t">My list</span>
        <span className="chest-fab__n" data-chest-count>0</span>
      </button>
      <dialog className="chest" data-chest aria-labelledby="chest-title">
        <div className="chest__top">
          <ChestMini className="chest__art" />
          <div className="chest__head">
            <p className="kicker" data-chest-kicker>Your treasure list</p>
            <h2 id="chest-title" data-chest-title>Saved events</h2>
          </div>
          <button className="chest__x" type="button" data-chest-close aria-label="Close"><Icon name="x" size={22} /></button>
        </div>
        <p className="chest__note" data-chest-note hidden />
        <ul className="chest__list" data-chest-list />
        <p className="chest__empty" data-chest-empty>Tap the <Icon name="star" size={16} /> on any event to save it here. Your list stays on this device.</p>
        <div className="chest__acts" data-chest-acts>
          <button className="btn btn--red" type="button" data-chest-share><Icon name="share-2" size={18} />Share my list</button>
          <a className="btn btn--line" href={`mailto:${site.email}`} data-chest-mail><Icon name="mail" size={18} />Email the advisors</a>
          <button className="btn btn--ink" type="button" data-chest-saveall hidden><Icon name="star" size={18} />Save all to my list</button>
          <button className="btn btn--text" type="button" data-chest-clear>Clear list</button>
        </div>
        <label className="chest__link" data-chest-linkbox hidden>
          <span>Copy this link:</span>
          <input type="text" readOnly data-chest-link />
        </label>
        <p className="chest__status" aria-live="polite" data-chest-status />
        {children}
      </dialog>
      <template data-tpl="chest-item">
        <li className="chest__item">
          <span className="chest__ic" />
          <div className="chest__txt"><b /><span /></div>
          <a className="chest__go" href="#events">Find</a>
          <Star name="" />
        </li>
      </template>
    </>
  );
}
