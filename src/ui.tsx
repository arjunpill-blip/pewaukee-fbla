import type { ReactNode } from "react";
import { allEvents, rlc, site } from "./content/site";
import { clusterIcon } from "./icons";
import { clusters, ELEMENTS, FORMATS, judgedEvents, juniorOnly, teamLabel, type FblaEvent } from "./content/events";
import { Barcode, IntroScene, WaveEdge } from "./art";
import { Star } from "./features";
import { Icon } from "./icons";
import { conf } from "./content/conf";

export type PageId = "home" | "about" | "join" | "compete" | "rlc" | "judge" | "contact" | "404";

export const href = {
  home: "index.html", about: "about.html", join: "join.html", compete: "compete.html",
  rlc: "rlc.html", judge: "judge.html", contact: "contact.html",
} as const;

const nav: [keyof typeof href, string][] = [
  ["about", "About"], ["compete", "Compete"], ["rlc", "Conference"], ["judge", "Judge"], ["contact", "Contact"],
];

export function Header({ page }: { page: PageId }) {
  return (
    <header className="hdr">
      <a className="skip" href="#main">Skip to content</a>
      <div className="wrap hdr__bar">
        <a className="brand" href={href.home}>
          <img className="brand__logo" src="images/pewaukee-p.png" alt="" width="36" height="45" />
          <span className="brand__txt"><b>Pewaukee FBLA</b><small>Pirates · {site.org}</small></span>
        </a>
        <nav className="hdr__nav" id="site-nav" aria-label="Main">
          <a className="hdr__home" href={href.home} aria-current={page === "home" ? "page" : undefined}>Home</a>
          {nav.map(([id, label]) => (
            <a key={id} href={href[id]} aria-current={page === id ? "page" : undefined}>{label}</a>
          ))}
          <a className="btn btn--red hdr__cta" href={`${href.join}#interest`}>Join the crew <Icon name="arrow-right" size={18} /></a>
        </nav>
        <button className="hdr__toggle" type="button" aria-expanded="false" aria-controls="site-nav">
          <span className="hdr__burger" aria-hidden="true"><i></i><i></i><i></i></span>
          <span className="sr">Menu</span>
        </button>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="ftr">
      <WaveEdge color="#111111" className="ftr__wave" />
      <div className="ftr__body">
        <div className="wrap ftr__grid">
          <div className="ftr__brand">
            <a className="brand brand--light" href={href.home}><img className="brand__logo brand__logo--lg" src="images/pewaukee-p.png" alt="" width="44" height="55" /><span className="brand__txt"><b>Pewaukee FBLA</b><small>{site.school}</small></span></a>
            <p>The business club and competition team of the Pewaukee Pirates.</p>
            <div className="ftr__social">
              <a href={site.instagram.url} aria-label="Pewaukee FBLA on Instagram"><Icon name="instagram" /></a>
              <a href={`mailto:${site.email}`} aria-label="Email the chapter advisor"><Icon name="mail" /></a>
              <a href={site.mapsUrl} aria-label="Map to Pewaukee High School"><Icon name="map-pin" /></a>
            </div>
          </div>
          <nav className="ftr__cols" aria-label="Footer">
            <div><h2>Chapter</h2><a href={href.about}>About us</a><a href={href.join}>Join</a><a href={href.contact}>Contact</a></div>
            <div><h2>Compete</h2><a href={`${href.compete}#route`}>Route to nationals</a><a href={`${href.compete}#events`}>All {allEvents.length} events</a></div>
            <div><h2>Conference</h2><a href={href.rlc}>Region 7 RLC</a><a href={href.judge}>Judge at RLC</a><a href={`${href.rlc}#where`}>Getting there</a></div>
          </nav>
        </div>
        <div className="wrap ftr__legal">
          <span>© {new Date().getFullYear()} Pewaukee FBLA · {site.school}, {site.address.street}, Pewaukee</span>
          <span>Website by {site.credits.builtBy}. FBLA is a registered name of Future Business Leaders of America, Inc.</span>
        </div>
      </div>
    </footer>
  );
}

/** Black ticker of every event, run twice so the loop is seamless. */
export function Marquee() {
  const items = allEvents.map((e) => e.name);
  const row = (hidden?: boolean) => (
    <ul className="marquee__row" aria-hidden={hidden ? "true" : undefined}>
      {items.map((n) => <li key={n}><Icon name="star" size={16} className="marquee__star" />{n}</li>)}
    </ul>
  );
  return (
    <section className="marquee" aria-label={`All ${items.length} competitive events`}>
      <div className="marquee__track">{row()}{row(true)}</div>
    </section>
  );
}

export function Head({ kicker, title, lead, light, center }: { kicker?: string; title: ReactNode; lead?: ReactNode; light?: boolean; center?: boolean }) {
  return (
    <div className={`head reveal ${light ? "head--light" : ""} ${center ? "head--center" : ""}`}>
      {kicker && <p className="kicker">{kicker}</p>}
      <h2>{title}</h2>
      {lead && <p className="head__lead">{lead}</p>}
    </div>
  );
}

/** Count-up figures with icons. */
export function Stats({ items, dark }: { items: { n: number; suffix?: string; label: string; icon: string }[]; dark?: boolean }) {
  return (
    <ul className={`stats ${dark ? "stats--dark" : ""}`}>
      {items.map((s) => (
        <li key={s.label} className="stat reveal">
          <span className="stat__ic"><Icon name={s.icon} size={26} /></span>
          <span className="stat__n"><span data-count={s.n}>{s.n}</span>{s.suffix}</span>
          <span className="stat__l">{s.label}</span>
        </li>
      ))}
    </ul>
  );
}

/** The conference pass: a ticket with perforation and barcode. */
export function Pass({ big }: { big?: boolean }) {
  const c = conf();
  return (
    <div className={`pass ${big ? "pass--big" : ""}`} role="img" aria-label={`Conference pass: ${rlc.name}, ${c.hostLine}. Date ${c.dateOr("coming soon")}.`}>
      <div className="pass__lanyard" aria-hidden="true"></div>
      <div className="pass__top">
        <span className="pass__tag">Region 7 · FBLA</span>
        <span className="pass__title">Leadership Conference</span>
        <span className="pass__host">{c.hostedBy}</span>
      </div>
      <div className="pass__body">
        <div><span className="pass__k">Date</span><DateText className="pass__v" fallback="Coming soon" /></div>
        <div><span className="pass__k">Venue</span><span className="pass__v">{c.hostSchool}</span></div>
        <div><span className="pass__k">Events</span><span className="pass__v">Judged + tests</span></div>
        <div><span className="pass__k">{c.workshopCount ? "Workshops" : "City"}</span><span className="pass__v">{c.workshopCount || c.hostCity}</span></div>
      </div>
      <div className="pass__stub">
        <span className="pass__admit">Admit: FBLA member</span>
        <Barcode />
      </div>
    </div>
  );
}

/** Explorer controls: how you compete (chips), career cluster (select) and search. */
export function EventFilters() {
  return (
    <div className="explorer" data-filters>
      <div className="chips" role="group" aria-label="How you compete">
        <button className="chip" type="button" aria-pressed="true" data-format="all"><Icon name="sparkles" size={18} />All {allEvents.length}</button>
        {FORMATS.map((f) => (
          <button className="chip" type="button" aria-pressed="false" data-format={f.key} key={f.key}>
            <Icon name={f.icon} size={18} />{f.name} <span className="chip__n">{allEvents.filter(f.has).length}</span>
          </button>
        ))}
      </div>
      <div className="explorer__row">
        <label className="select">
          <span className="sr">Career cluster</span>
          <Icon name="layers" size={20} />
          <select data-cluster>
            <option value="">All career clusters</option>
            {clusters().map((c) => <option key={c} value={c}>{c} ({allEvents.filter((e) => e.cluster === c).length})</option>)}
          </select>
        </label>
        <label className="toggle"><input type="checkbox" data-junior /> <span>Grades 9–10 events only</span></label>
        <label className="search">
          <Icon name="search" size={20} />
          <span className="sr">Search events</span>
          <input type="search" placeholder="Search, e.g. design or marketing" data-search />
        </label>
      </div>
      <p className="explorer__count" aria-live="polite" data-count-out>Showing all {allEvents.length} events</p>
    </div>
  );
}

/** One event card for the explorer. */
export function EventCard({ e, i }: { e: FblaEvent; i: number }) {
  return (
    <li className={`ecard ecard--${i % 4}`} data-cluster={e.cluster} data-el={e.el.join(" ")} data-team={e.team} data-junior={juniorOnly(e) ? "1" : undefined} data-name={`${e.name} ${e.cluster}`.toLowerCase()}>
      <Star name={e.name} />
      <span className="ecard__ic"><Icon name={clusterIcon(e.cluster)} size={22} /></span>
      <span className="ecard__t">{e.name}</span>
      <span className="ecard__g">{e.cluster}</span>
      <span className="ecard__tags">
        <span className="tag tag--team"><Icon name={e.team === "1" ? "user-round" : "users"} size={14} />{teamLabel(e.team)}</span>
        {juniorOnly(e) && <span className="tag tag--gold">Grades 9–10</span>}
        {e.el.map((x) => <span key={x} className="tag" title={ELEMENTS[x].long}>{ELEMENTS[x].short}</span>)}
      </span>
    </li>
  );
}

/** Red call-to-action band with a wave edge. */
export function CtaBand({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="cta">
      <WaveEdge color="var(--red)" className="cta__wave" />
      <div className="cta__body">
        <div className="wrap cta__in reveal">
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="cta__btns">{children}</div>
        </div>
        <svg className="cta__anchor" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: '<path d="M12 6v16"/><path d="m19 13 2-1a9 9 0 0 1-18 0l2 1"/><path d="M9 11h6"/><circle cx="12" cy="4" r="2"/>' }} />
      </div>
    </section>
  );
}

/* ---------- forms ---------- */

/** sentTitle/sentKicker headline the success card ("Welcome aboard, Pirate!"); sent is the line under it. */
export function Form({ id, kind, button, sent, sentTitle, sentKicker, children }: { id: string; kind: "join" | "judge" | "contact"; button: string; sent: string; sentTitle: string; sentKicker: string; children: ReactNode }) {
  return (
    <form className="form" id={id} data-form={kind} data-endpoint={site.formEndpoint} data-sent={sent} data-sent-title={sentTitle} data-sent-kicker={sentKicker} data-email={site.email} noValidate>
      <div className="hp" aria-hidden="true"><label htmlFor={`${id}-w`}>Website</label><input id={`${id}-w`} name="website" tabIndex={-1} autoComplete="off" /></div>
      {children}
      <div className="form__foot">
        <button className="btn btn--red btn--lg" type="submit">{button} <Icon name="arrow-right" size={18} /></button>
        <p className="form__note"><Icon name="check" size={16} /> Goes only to the chapter advisors and officers.</p>
      </div>
      <div className="form__status" role="status" aria-live="polite"></div>
    </form>
  );
}

export function Field({ name, label, type = "text", auto, required = true, full, area }: {
  name: string; label: string; type?: string; auto?: string; required?: boolean; full?: boolean; area?: boolean;
}) {
  const id = `f-${name}`;
  return (
    <div className={`field ${full ? "field--full" : ""}`}>
      <label htmlFor={id}>{label}{!required && <span className="opt"> (optional)</span>}</label>
      {area ? <textarea id={id} name={name} rows={5} required={required}></textarea>
        : <input id={id} name={name} type={type} autoComplete={auto} required={required} />}
    </div>
  );
}

export function Pick({ name, label, options, full }: { name: string; label: string; options: string[]; full?: boolean }) {
  const id = `f-${name}`;
  return (
    <div className={`field ${full ? "field--full" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} required defaultValue=""><option value="" disabled>Choose one</option>{options.map((o) => <option key={o}>{o}</option>)}</select>
    </div>
  );
}

export function EventPicker() {
  return (
    <fieldset className="picker field--full" data-pick-max="3">
      <legend>Events you'd like to judge <span className="opt">(up to three)</span></legend>
      <p className="picker__count" data-pick-count aria-live="polite">0 of 3 chosen</p>
      <div className="picker__groups">
        {clusters().map((c) => {
          const list = judgedEvents().filter((e) => e.cluster === c);
          return list.length ? (
            <div key={c} className="picker__group">
              <p className="picker__g"><Icon name={clusterIcon(c)} size={18} />{c}</p>
              {list.map((e) => (
                <label className="picker__opt" key={e.name}><input type="checkbox" name="events" value={e.name} /><span>{e.name}</span></label>
              ))}
            </div>
          ) : null;
        })}
      </div>
    </fieldset>
  );
}

/** The first-visit intro overlay. Only shown when the head script adds html.intro-on. */
export function Intro() {
  return (
    <div className="intro" id="intro" aria-hidden="true">
      <IntroScene />
      <button className="intro__skip" type="button" data-intro-skip tabIndex={-1}>Skip <Icon name="arrow-right" size={16} /></button>
    </div>
  );
}

/** The conference date. The browser swaps it for the fallback once the day has passed (main.js). */
export function DateText({ className = "", fallback, withTime }: { className?: string; fallback: string; withTime?: boolean }) {
  const c = conf();
  const text = c.dateText ? (withTime && c.timeText ? `${c.dateText}, ${c.timeText}` : c.dateText) : fallback;
  return <span className={className} data-until={c.until || undefined} data-after={fallback}>{text}</span>;
}

/** Hero label as a swallowtail pennant raised on a little mast (replaces the old pill badge). */
export function Pennant({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <p className="pennant">
      <span className="pennant__pole" aria-hidden="true" />
      <span className="pennant__wrap"><span className="pennant__flag"><Icon name={icon} size={18} /><span>{children}</span></span></span>
    </p>
  );
}
