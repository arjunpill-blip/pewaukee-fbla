import type { ReactNode } from "react";
import { achievements, advisors, allEvents, mission, officers, rlc, site, values, yearsSince } from "../content/site";
import { BuoyArt, ClipboardArt, HelmArt, LostCompass, ShipHero, WaveEdge } from "../art";
import { Icon } from "../icons";
import { conf } from "../content/conf";
import { CtaBand, EventPicker, Field, Footer, Form, Head, Header, Intro, Pennant, Pick, href } from "../ui";

const valueIcon: Record<string, string> = { Excellence: "award", Leadership: "ship-wheel", Service: "life-buoy" };
const initials = (n: string) => n.split(" ").map((p) => p[0]).join("");

function SubHero({ badge, icon, title, lead, art, tone = "red", children }: {
  badge: string; icon: string; title: ReactNode; lead: string; art?: ReactNode; tone?: "red" | "ink"; children?: ReactNode;
}) {
  return (
    <section className={`hero hero--short ${tone === "ink" ? "hero--ink" : "hero--home"}`}>
      <div className={`hero__dots ${tone === "ink" ? "hero__dots--red" : ""}`} aria-hidden="true"></div>
      <div className="wrap hero__grid">
        <div className="hero__text">
          <Pennant icon={icon}>{badge}</Pennant>
          <h1 className="hero__h1 hero__h1--md">{title}</h1>
          <p className="hero__lead">{lead}</p>
          {children && <div className="hero__btns">{children}</div>}
        </div>
        {art && <div className="hero__art hero__art--spot">{art}</div>}
      </div>
      <WaveEdge color="var(--paper)" className="hero__wave" />
    </section>
  );
}

/* ---------------- About ---------------- */
export const aboutMeta = { file: "about.html", title: "About Pewaukee FBLA · Mission, values and advisors", description: "Who runs the Pewaukee High School FBLA chapter, what it stands for, and how to reach the advisors." };
export function About() {
  return (
    <>
      <Intro />
      <Header page="about" />
      <main id="main">
        <SubHero badge="Our chapter" icon="anchor" title={<>The Pirates' business <span className="hl-dark">crew</span></>} lead={`The ${site.school} chapter of ${site.org}.`} art={<HelmArt />}>
          <a className="btn btn--white btn--lg" href={`${href.join}#interest`}>Join the crew <Icon name="arrow-right" size={20} /></a>
        </SubHero>

        <section className="band band--paper">
          <div className="wrap">
            <figure className="quote reveal">
              <Icon name="compass" size={40} className="quote__ic" />
              <blockquote>{mission}</blockquote>
              <figcaption>Our mission</figcaption>
            </figure>
          </div>
        </section>

        <section className="band">
          <div className="wrap">
            <Head kicker="What we stand for" title="Three values" center />
            <div className="values">
              {values.map((v) => (
                <article key={v.name} className="vcard reveal">
                  <span className="vcard__ic"><Icon name={valueIcon[v.name] ?? "star"} size={34} /></span>
                  <h3>{v.name}</h3>
                  <p>{v.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="band band--ink">
          <div className="wrap">
            <Head light kicker="At the helm" title="Advisors" lead={`Both teach business education at ${site.school}.`} />
            <div className="people">
              {advisors.map((a) => (
                <article key={a.name} className="person reveal">
                  <span className="person__av">{a.photo ? <img src={a.photo} alt={`${a.name}, ${a.role}`} width="96" height="96" /> : <span aria-hidden="true">{initials(a.name)}</span>}</span>
                  <div>
                    <h3>{a.name}</h3>
                    <p className="person__role">{a.role}</p>
                    <p className="person__note"><Icon name="star" size={16} /> {a.since ? <>Chapter advisor for <span data-since={a.since}>{yearsSince(a.since)}</span> years</> : a.note}</p>
                    {a.email && <a className="more more--light" href={`mailto:${a.email}`}>Email {a.name.split(" ")[0] === "Shawn" ? "Mr. Prell" : a.name} <Icon name="arrow-right" size={18} /></a>}
                  </div>
                </article>
              ))}
              {officers.map((o) => (
                <article key={o.name} className="person reveal">
                  <span className="person__av person__av--red" aria-hidden="true"><span>{initials(o.name)}</span></span>
                  <div><h3>{o.name}</h3><p className="person__role">{o.role}{o.grade ? `, grade ${o.grade}` : ""}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {achievements.length > 0 && (
          <section className="band band--paper">
            <div className="wrap">
              <Head kicker="Trophy case" title="Results and awards" />
              <ul className="awards">
                {achievements.map((a, i) => <li key={i} className="reveal"><Icon name="trophy" /><b>{a.year}</b><span>{a.title}{a.detail ? ` · ${a.detail}` : ""}</span></li>)}
              </ul>
            </div>
          </section>
        )}

        <CtaBand title="Come aboard" text={`Open to every ${site.school} student, grades 9 to 12.`}>
          <a className="btn btn--white btn--lg" href={`${href.join}#interest`}>Join the crew <Icon name="arrow-right" size={20} /></a>
        </CtaBand>
      </main>
      <Footer />
    </>
  );
}

/* ---------------- Join ---------------- */
const steps = [
  { icon: "hand", t: "Raise your hand", d: "Fill in the short form below, or talk to Mr. Prell in the business wing." },
  { icon: "users", t: "Come to a meeting", d: "Meet the officers and hear what's coming up this year." },
  { icon: "id-card", t: "Become a member", d: "Register and pay dues through the chapter so you're on the FBLA roster." },
  { icon: "trophy", t: "Pick an event", d: `Choose one of ${allEvents.length} events and compete at Regionals.` },
];
export const joinMeta = { file: "join.html", title: "Join Pewaukee FBLA · How students sign up", description: "How a Pewaukee High School student joins FBLA, what it costs and when the chapter meets, with a quick interest form." };
export function Join() {
  return (
    <>
      <Intro />
      <Header page="join" />
      <main id="main">
        <SubHero badge="Grades 9 to 12" icon="sailboat" title={<>Join the <span className="hl-dark">crew</span></>} lead="Compete, lead and build skills that colleges and employers notice. No experience needed." art={<BuoyArt />}>
          <a className="btn btn--white btn--lg" href="#interest">I'm interested <Icon name="arrow-right" size={20} /></a>
          <a className="btn btn--ghost btn--lg" href={href.compete}>See the events</a>
        </SubHero>

        <section className="band band--paper">
          <div className="wrap">
            <Head kicker="Four steps" title="How to come aboard" center />
            <ol className="steps steps--light">
              {steps.map((s, i) => (
                <li key={s.t} className="step reveal">
                  <span className="step__n">{i + 1}</span>
                  <span className="step__ic"><Icon name={s.icon} size={28} /></span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </li>
              ))}
            </ol>
            <div className="chips-info reveal">
              <span><Icon name="calendar" size={18} /> Meetings: {site.meetings ? `${site.meetings.when}, ${site.meetings.where}` : "announced at the start of the year"}</span>
              <span><Icon name="piggy-bank" size={18} /> Dues: {site.dues ?? "posted soon, ask an advisor"}</span>
            </div>
          </div>
        </section>

        <section className="band" id="interest">
          <div className="wrap split split--top">
            <div className="split__text">
              <Head kicker="Takes a minute" title="Tell us you're interested" lead="An officer or advisor will email you the next meeting date. Nothing is owed until you register." />
            </div>
            <div className="form-card reveal">
              <Form id="join-form" kind="join" button="Join the crew" sentKicker="You're on the list" sentTitle="Welcome aboard, Pirate!" sent="An officer will email you the date of the next meeting.">
                <Field name="name" label="Full name" auto="name" />
                <Field name="email" label="School email" type="email" auto="email" />
                <Pick name="grade" label="Grade" options={["9", "10", "11", "12"]} />
                <Pick name="interest" label="Event you're curious about" options={["Not sure yet", ...allEvents.map((e) => e.name)]} />
              </Form>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

/* ---------------- Judge ---------------- */
const why = [
  { icon: "lightbulb", t: "Make an impact", d: "Your feedback shapes how students present, build and think about business." },
  { icon: "handshake", t: "Meet local talent", d: "See the next generation up close and connect with other professionals on your panel." },
  { icon: "heart-handshake", t: "Give back", d: "Support Pewaukee students and FBLA chapters across Region 7." },
];
export const judgeMeta = { file: "judge.html", title: "Judge at the Region 7 FBLA Leadership Conference", description: "Business professionals and community members can sign up to judge FBLA competitive events at the Region 7 Leadership Conference." };
export function Judge() {
  const c = conf();
  return (
    <>
      <Intro />
      <Header page="judge" />
      <main id="main">
        <SubHero tone="ink" badge={c.us ? "Volunteers wanted" : c.known ? `${site.schoolYear} · Hosted by ${c.hostSchool}` : "Judges wanted"} icon="clipboard-check" title={<>Judge at the <span className="hl">conference</span></>}
          lead={c.us
            ? `Score up to three student events at the ${rlc.name}: presentations, speeches, interviews and role plays. No FBLA experience needed: every event comes with an official rubric.`
            : `This year's conference is at ${c.at}, and the host chapter organizes the judges. Join our judge list: the Pewaukee advisors will be in touch, and we'll call on you when Pewaukee hosts again.`}
          art={<ClipboardArt />}>
          <a className="btn btn--red btn--lg" href="#signup">{c.us ? "Sign up to judge" : "Join the judge list"} <Icon name="arrow-right" size={20} /></a>
        </SubHero>

        <section className="band band--paper">
          <div className="wrap">
            <div className="values">
              {why.map((w) => (
                <article key={w.t} className="vcard reveal">
                  <span className="vcard__ic"><Icon name={w.icon} size={34} /></span>
                  <h2>{w.t}</h2>
                  <p>{w.d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="band" id="signup">
          <div className="wrap">
            <Head kicker="Takes two minutes" title={c.us ? "Sign up to judge" : "Join the judge list"} lead={c.us ? "An advisor will email your event, arrival time and rubric before the conference." : "Your details go to the Pewaukee FBLA advisors. They'll be in touch about judging this year, and keep you on the list for the years Pewaukee hosts."} />
            <div className="form-card form-card--wide reveal">
              <Form id="judge-form" kind="judge" button={c.us ? "Sign up to judge" : "Join the judge list"} sentKicker={c.us ? "Judge sign-up" : "Judge list"} sentTitle="You're signed on!" sent={c.us ? "Thank you! An advisor will email your event assignment and arrival time." : "Thank you! An advisor will be in touch about judging."}>
                <Field name="name" label="Full name" auto="name" />
                <Field name="email" label="Email" type="email" auto="email" />
                <Field name="profession" label="Profession or job title" auto="organization-title" />
                <Field name="organization" label="Company or organization" auto="organization" required={false} />
                <EventPicker />
              </Form>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

/* ---------------- Contact ---------------- */
export const contactMeta = { file: "contact.html", title: "Contact Pewaukee FBLA · Message the advisors", description: "Send the Pewaukee High School FBLA advisors a message about joining, the Region 7 conference, judging or sponsoring." };
export function Contact() {
  return (
    <>
      <Intro />
      <Header page="contact" />
      <main id="main">
        <SubHero badge="We read every message" icon="mail" title={<>Send up a <span className="hl-dark">flare</span></>} lead="Joining, the conference, judging or sponsoring: message the advisors and they'll get back to you." />
        <section className="band band--paper">
          <div className="wrap split split--top">
            <div className="contact-cards">
              <a className="ccard reveal" href={`mailto:${site.email}`}><Icon name="mail" size={28} /><b>Email the advisor</b><span>Mr. Prell, chapter advisor</span></a>
              <a className="ccard reveal" href={site.instagram.url}><Icon name="instagram" size={28} /><b>Instagram</b><span>{site.instagram.handle}</span></a>
              <a className="ccard reveal" href={site.mapsUrl}><Icon name="map-pin" size={28} /><b>Visit</b><span>{site.school}, {site.address.street}</span></a>
            </div>
            <div className="form-card reveal">
              <Form id="contact-form" kind="contact" button="Send message" sentKicker="Message sent" sentTitle="Your bottle is afloat!" sent="An advisor will reply by email within a few school days.">
                <Field name="name" label="Full name" auto="name" />
                <Field name="email" label="Email" type="email" auto="email" />
                <Pick name="role" label="I am a" full options={["Student", "Parent or family", "Judge or volunteer", "Business or sponsor", "Another FBLA chapter", "Other"]} />
                <Field name="message" label="Message" area full />
              </Form>
            </div>
          </div>
        </section>
        <section className="band" id="sponsor">
          <div className="wrap split">
            <div className="split__text">
              <Head kicker="Sponsors and partners" title="Back the Pirates" lead={`Local businesses help our members get to State and nationals${conf().us ? " and keep the regional conference we host running" : ""}. Choose 'Business or sponsor' in the form to start the conversation.`} />
            </div>
            <div className="split__art split__art--small reveal"><ShipHero /></div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

/* ---------------- 404 ---------------- */
export const notFoundMeta = { file: "404.html", title: "Lost at sea · Pewaukee FBLA", description: "This page isn't on the Pewaukee FBLA site." };
export function NotFound() {
  return (
    <>
      <Intro />
      <Header page="404" />
      <main id="main">
        <section className="hero hero--home hero--short hero--lost">
          <div className="hero__dots" aria-hidden="true"></div>
          <div className="wrap hero__grid">
            <div className="hero__text">
              <Pennant icon="compass">Error 404</Pennant>
              <h1 className="hero__h1 hero__h1--md">Lost at sea</h1>
              <p className="hero__lead">That page isn't on the map. It may have moved when we rebuilt the site.</p>
              <div className="hero__btns">
                <a className="btn btn--white btn--lg" href={href.home}>Back to port <Icon name="arrow-right" size={20} /></a>
                <a className="btn btn--ghost btn--lg" href={href.rlc}>The conference</a>
              </div>
            </div>
            <div className="hero__art hero__art--spot"><LostCompass /></div>
          </div>
          <WaveEdge color="#111111" className="hero__wave" />
        </section>
      </main>
      <Footer />
    </>
  );
}
