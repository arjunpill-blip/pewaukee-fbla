import { allEvents, site } from "../content/site";
import { EVENTS_SEASON } from "../content/events";
import { PodiumArt, WaveEdge } from "../art";
import { Voyage } from "../voyage";
import { Icon } from "../icons";
import { Quiz, TreasureChest } from "../features";
import { CtaBand, EventCard, EventFilters, Footer, Head, Header, href, Intro, Pennant } from "../ui";

export const meta = {
  file: "compete.html",
  title: `Compete · ${allEvents.length} FBLA business events for Pewaukee students`,
  description: `Browse the ${allEvents.length} FBLA events Pewaukee members compete in, and the route from the regional conference to State and nationals.`,
};

const prep = [
  { icon: "search", t: "Pick an event", d: "Browse the list below and choose what fits how you like to work." },
  { icon: "users", t: "Prep with an advisor", d: "Plan your presentation, project or practice with an advisor and teammates." },
  { icon: "mic", t: "Practice out loud", d: "Run it in front of the chapter before judges see it." },
  { icon: "trophy", t: "Compete at Regionals", d: "Present at the Region 7 conference. Top finishers go on to State." },
];

export default function Compete() {
  return (
    <>
      <Intro />
      <Header page="compete" />
      <main id="main">
        <section className="hero hero--home hero--short">
          <div className="hero__dots" aria-hidden="true"></div>
          <div className="wrap hero__grid">
            <div className="hero__text">
              <Pennant icon="trophy">FBLA competitive events</Pennant>
              <h1 className="hero__h1 hero__h1--md">Compete in <span className="num">{allEvents.length}</span> business events</h1>
              <p className="hero__lead">Pick one, prepare it with an advisor, and present to professional judges. The best finishers at Regionals sail on to State and nationals.</p>
              <div className="hero__btns">
                <a className="btn btn--white btn--lg" href="#events">Browse events <Icon name="arrow-right" size={20} /></a>
                <a className="btn btn--ghost btn--lg" href="#route">See the route</a>
              </div>
            </div>
            <div className="hero__art hero__art--podium"><PodiumArt /></div>
          </div>
          <WaveEdge color="var(--paper)" className="hero__wave" />
        </section>

        <section className="band band--paper" id="route">
          <div className="wrap">
            <Head kicker="Chart your course" title="From Pewaukee to nationals" center lead="Where the chapter is in the season right now, and how long until the next conference." />
            <div className="map-wide reveal"><Voyage /></div>
          </div>
        </section>

        <section className="band band--ink band--quiz" id="quiz">
          <div className="wrap">
            <Head light center kicker="Not sure where to start?" title="Find your treasure" lead="Five quick clues about how you like to work. We'll mark the events that fit you best." />
            <Quiz />
          </div>
        </section>

        <section className="band" id="events">
          <div className="wrap">
            <Head kicker={`The ${EVENTS_SEASON} list`} title={`All ${allEvents.length} events`} lead={<>Every FBLA high school event this year, by career cluster. Rules and guidelines for each one are on <a href={site.fblaUrl}>fbla.org</a>.</>} />
            <EventFilters />
            <ul className="ecards" data-ecards>
              {allEvents.map((e, i) => <EventCard key={e.name} e={e} i={i} />)}
            </ul>
            <p className="empty" data-empty hidden>No events match. Try another format, cluster or word.</p>
            <p className="ecards-tip" data-star-tip>Tip: tap the <Icon name="star" size={16} /> on any event to save it to your list, then share it with a friend or the advisors.</p>
          </div>
        </section>

        <section className="band band--ink" id="prep">
          <div className="wrap">
            <Head light kicker="How it works" title="From pick to podium" center />
            <ol className="steps">
              {prep.map((p, i) => (
                <li key={p.t} className="step reveal">
                  <span className="step__n">{i + 1}</span>
                  <span className="step__ic"><Icon name={p.icon} size={28} /></span>
                  <h3>{p.t}</h3>
                  <p>{p.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <CtaBand title="Pick your event this season" text={`Every ${site.school} student can compete. Join first, then choose with an advisor.`}>
          <a className="btn btn--white btn--lg" href={`${href.join}#interest`}>Join the crew <Icon name="arrow-right" size={20} /></a>
        </CtaBand>
        <TreasureChest />
      </main>
      <Footer />
    </>
  );
}
