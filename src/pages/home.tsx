import { advisors, allEvents, site } from "../content/site";
import { FORMATS } from "../content/events";
import { BuoyArt, HelmArt, PodiumArt, ShipHero, WaveEdge } from "../art";
import { seasonStops, Voyage } from "../voyage";
import { CalMenu, QuizInvite } from "../features";
import { Icon } from "../icons";
import { CtaBand, DateText, Footer, Intro, Head, Header, Marquee, Pass, Pennant, Stats, href } from "../ui";
import { conf } from "../content/conf";


export const meta = {
  file: "index.html",
  title: "Pewaukee FBLA · Business club of the Pewaukee Pirates",
  description: `Pewaukee High School's FBLA chapter: compete in ${allEvents.length} business events, lead, serve, and take on the Region 7 Leadership Conference.`,
};

export default function Home() {
  const c = conf();
  return (
    <>
      <Intro />
      <Header page="home" />
      <main id="main">
        <section className="hero hero--home">
          <div className="hero__dots" aria-hidden="true"></div>
          <div className="wrap hero__grid">
            <div className="hero__text">
              <Pennant icon="anchor">Home of the Pirates · {site.org}</Pennant>
              <h1 className="hero__h1">
                <span className="hero__line">Pewaukee</span>
                <span className="hero__line hero__line--outline">FBLA</span>
              </h1>
              <p className="hero__lead">
                Pirates who compete, lead and serve in business. Pick from {allEvents.length} events, sharpen real skills, and {c.us ? "help run the Region 7 Leadership Conference at our school" : "take them to the Region 7 Leadership Conference"}.
              </p>
              <div className="hero__btns">
                <a className="btn btn--white btn--lg" href={`${href.join}#interest`}>Join the crew <Icon name="arrow-right" size={20} /></a>
                <a className="btn btn--ghost btn--lg" href={href.judge}>Judge at RLC</a>
              </div>
            </div>
            <div className="hero__art"><ShipHero /></div>
          </div>
          <WaveEdge color="#111111" className="hero__wave" />
        </section>

        <Marquee />

        <section className="band band--paper">
          <div className="wrap">
            <Stats items={[
              { n: allEvents.length, label: "events to compete in", icon: "trophy" },
              c.workshopCount ? { n: c.workshopCount, label: "conference workshops", icon: "presentation" } : { n: 4, label: "kinds of events to try", icon: "sparkles" },
              { n: 15, label: "years Mr. Prell has advised", icon: "ship-wheel" },
              { n: 3, label: "levels: Regional, State, National", icon: "flag" },
            ]} />
          </div>
        </section>

        <section className="band" id="crew">
          <div className="wrap">
            <Head kicker="All hands on deck" title="What members do" lead="Three things fill an FBLA year at Pewaukee. Most members do all three." />
            <div className="trio">
              <article className="tcard reveal">
                <PodiumArt />
                <h3>Compete</h3>
                <p>Pick one of {allEvents.length} events, prepare with an advisor, and present to professional judges.</p>
                <a className="more" href={href.compete}>See the events <Icon name="arrow-right" size={18} /></a>
              </article>
              <article className="tcard tcard--red reveal">
                <HelmArt />
                <h3>Lead</h3>
                <p>Officers take the helm: running chapter meetings{c.us ? " and planning the regional conference we host" : ", planning events and leading the chapter"}.</p>
                <a className="more" href={href.about}>Meet the chapter <Icon name="arrow-right" size={18} /></a>
              </article>
              <article className="tcard reveal">
                <BuoyArt />
                <h3>Serve</h3>
                <p>Community service projects through the school year, right here in Pewaukee.</p>
                <a className="more" href={href.join}>Get involved <Icon name="arrow-right" size={18} /></a>
              </article>
            </div>
          </div>
        </section>

        <section className="band band--paper" id="route">
          <div className="wrap">
            <Head center kicker="Chart your course" title="The route to nationals" lead={`Follow the Pirates' ship through the ${site.schoolYear} season, live. A top finish at Regionals sails you on to State, and a top finish at State to nationals.`} />
            <div className="map-wide reveal"><Voyage /></div>
            <ol className="route-steps route-steps--row reveal">
              {seasonStops().map((s, i) => (
                <li key={s.label}>
                  <span className={`route-steps__n${i === 2 ? " route-steps__n--gold" : ""}`}>{i + 1}</span>
                  <div><b>{s.label}</b><span>{s.line}{s.whenLong && <span data-until={s.until} data-after="">{` · ${s.whenLong}`}</span>}</span></div>
                  <CalMenu cal={s.cal} what={s.title} />
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="band band--ink" id="conference">
          <div className="wrap split">
            <div className="split__text">
              <Head light kicker={c.us ? "We host it" : `${site.schoolYear} conference`} title="Region 7 Leadership Conference" lead={c.us
                ? `Chapters from across the region come to ${site.school} for a full day of judged events${c.workshopCount ? ` and ${c.workshopCount} hands-on workshops` : ""}.`
                : c.known ? `This year ${c.hostSchool} hosts. Pewaukee members compete in judged events and pick up new skills in workshops.` : "This year's host school hasn't been announced yet. Pewaukee members compete in judged events and pick up new skills in workshops."} />
              <p className="conf-date reveal"><span>Date</span><DateText fallback="Coming soon: watch this page and Instagram" /></p>
              <div className="btn-row reveal">
                <a className="btn btn--red btn--lg" href={href.rlc}>Conference details <Icon name="arrow-right" size={20} /></a>
                {c.us && <a className="btn btn--ghost btn--lg" href={href.judge}>Volunteer to judge</a>}
              </div>
            </div>
            <div className="split__art split__art--pass reveal"><Pass /></div>
          </div>
        </section>

        <section className="band" id="events">
          <div className="wrap">
            <Head kicker="Find your event" title={`${allEvents.length} events, four ways to compete`} lead="Ace a test, pitch a panel, think on your feet, or build something ahead of time. Plenty of events mix two or three." center />
            <div className="groups">
              {FORMATS.map((f, i) => {
                const list = allEvents.filter(f.has);
                return (
                  <a key={f.key} className={`gcard gcard--${i} reveal`} href={`${href.compete}?format=${f.key}#events`}>
                    <span className="gcard__ic"><Icon name={f.icon} size={32} /></span>
                    <span className="gcard__n">{list.length}</span>
                    <span className="gcard__t">{f.name}</span>
                    <span className="gcard__list">{list.slice(0, 3).map((e) => e.name).join(" · ")}{list.length > 3 ? " …" : ""}</span>
                  </a>
                );
              })}
            </div>
            <QuizInvite href={`${href.compete}#quiz`} />
          </div>
        </section>

        <section className="band band--paper" id="faq">
          <div className="wrap split split--top">
            <div className="split__text">
              <Head kicker="Before you board" title="Questions" lead="What students and parents ask before joining." />
              <a className="btn btn--ink reveal" href={href.contact}>Ask an advisor <Icon name="arrow-right" size={18} /></a>
            </div>
            <div className="faq reveal">
              <details open><summary>Do I need business experience?</summary><p>No. Events range from public speaking and design to coding, finance and video, and most members start with none.</p></details>
              <details><summary>Which grades can join?</summary><p>Any {site.school} student in grades 9 to 12.</p></details>
              <details><summary>What does it cost?</summary><p>{site.dues ?? "Dues for this school year will be posted on the Join page. Until then, ask an advisor."}</p></details>
              <details><summary>When does the chapter meet?</summary><p>{site.meetings ? `${site.meetings.when}, ${site.meetings.where}.` : "Meeting days and the room are announced on Instagram and the Join page at the start of the year."}</p></details>
              <details><summary>Who runs the chapter?</summary><p>{advisors.map((a) => a.name).join(" and ")}, business education teachers, with a student officer team.</p></details>
            </div>
          </div>
        </section>

        <CtaBand title="Set sail with Pewaukee FBLA" text={`Open to every ${site.school} student, grades 9 to 12. Follow ${site.instagram.handle} for meetings and results.`}>
          <a className="btn btn--white btn--lg" href={`${href.join}#interest`}>Join the crew <Icon name="arrow-right" size={20} /></a>
          <a className="btn btn--ghost btn--lg" href={site.instagram.url}><Icon name="instagram" size={20} /> Instagram</a>
        </CtaBand>
      </main>
      <Footer />
    </>
  );
}
