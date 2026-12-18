import { allEvents, rlc, site } from "../content/site";
import { conf } from "../content/conf";
import { ClipboardArt, LakeMap, TownMap, WaveEdge } from "../art";
import { Icon, trackIcon, workshopIcon } from "../icons";
import { CalMenu } from "../features";
import { calLinks } from "../calendar";
import { voyage } from "../content/voyage";
import { CtaBand, DateText, Footer, Head, Header, Intro, Pass, Stats, href } from "../ui";

export const meta = (() => {
  const c = conf();
  return {
    file: "rlc.html",
    title: `Region 7 FBLA Leadership Conference · ${c.us ? "Hosted by Pewaukee FBLA" : (c.known ? `At ${c.hostSchool}` : "Host to be announced")}`,
    description: `The Region 7 FBLA Leadership Conference, ${c.us ? `hosted by Pewaukee FBLA at ${site.school}` : c.known ? `hosted this year by ${c.at}` : "with this year's host school to be announced"}: judged competitive events and workshops for FBLA members across the region.`,
  };
})();

function Tracks({ tracks }: { tracks: { name: string; items: string[] }[] }) {
  return (
    <div className="tracks">
      {tracks.map((t, i) => (
        <article className={`track track--${i % 4} reveal`} key={t.name}>
          <header className="track__head"><Icon name={trackIcon[t.name] ?? "compass"} size={30} /><h3>{t.name}</h3></header>
          <ul>
            {t.items.map((w) => <li key={w}><span className="track__ic"><Icon name={workshopIcon[w] ?? "star"} size={20} /></span>{w}</li>)}
          </ul>
        </article>
      ))}
    </div>
  );
}

export default function Rlc() {
  const c = conf();
  const past = rlc.past[0];
  const v = voyage();
  const regionalCal = calLinks(v.year, v.stops[0]);
  return (
    <>
      <Intro />
      <Header page="rlc" />
      <main id="main">
        <section className="hero hero--ink">
          <div className="hero__dots hero__dots--red" aria-hidden="true"></div>
          <div className="wrap hero__grid">
            <div className="hero__text">
              <h1 className="hero__h1 hero__h1--md">Region 7 Leadership <span className="hl">Conference</span></h1>
              <p className="hero__lead">
                {c.us
                  ? `A full day of judged competitive events${c.workshopCount ? ` and ${c.workshopCount} hands-on workshops` : ""} for FBLA members from across the region, at ${site.school}.`
                  : `This year the regional conference is at ${c.at}. Pewaukee members compete in judged events and pick up skills in workshops alongside chapters from across Region 7.`}
              </p>
              <ul className="facts">
                <li><Icon name="calendar" size={20} /><span><b><DateText fallback="Date coming soon" /></b>{c.dateText ? (c.timeText ?? "Start time coming soon") : "Posted here and on Instagram once it's set"}</span></li>
                <li><Icon name="map-pin" size={20} /><span><b>{c.hostSchool}</b>{c.us ? `${site.address.street}, Pewaukee` : c.hostCity}</span></li>
              </ul>
              <div className="hero__btns">
                {c.us
                  ? <a className="btn btn--red btn--lg" href={href.judge}>Volunteer to judge <Icon name="arrow-right" size={20} /></a>
                  : <a className="btn btn--red btn--lg" href={href.compete}>Pick your event <Icon name="arrow-right" size={20} /></a>}
                {rlc.registrationUrl && <a className="btn btn--ghost btn--lg" href={rlc.registrationUrl}>Registration</a>}
                {c.mapsUrl && <a className="btn btn--ghost btn--lg" href={c.mapsUrl}><Icon name="map-pin" size={20} /> Directions</a>}
              </div>
            </div>
            <div className="hero__art hero__art--pass"><Pass big /></div>
          </div>
          <WaveEdge color="var(--paper)" className="hero__wave" />
        </section>

        <section className="band band--paper band--tight">
          <div className="wrap">
            <Stats items={[
              { n: allEvents.length, label: "FBLA events this year", icon: "trophy" },
              c.workshopCount ? { n: c.workshopCount, label: "workshops", icon: "presentation" } : { n: 4, label: "kinds of events", icon: "sparkles" },
              { n: 3, label: "levels: Regional, State, National", icon: "flag" },
              { n: 1, label: c.us ? "big day at Pewaukee" : `big day in ${c.hostCity}`, icon: "calendar" },
            ]} />
          </div>
        </section>

        {c.workshopCount > 0 ? (
          <section className="band" id="workshops">
            <div className="wrap">
              <Head kicker="Pick your sessions" title={`${c.workshopCount} workshops`} lead="Between competitive events, members choose the workshops that fit their goals." center />
              <Tracks tracks={c.tracks} />
            </div>
          </section>
        ) : (
          <section className="band" id="workshops">
            <div className="wrap">
              <Head kicker={`From ${rlc.ourWorkshops.year}`} title="The workshops we ran when we hosted" lead={`This year's workshop list comes from ${c.the} and will be posted here once it's shared. Here's the program Pewaukee FBLA put on in ${rlc.ourWorkshops.year}.`} center />
              <Tracks tracks={rlc.ourWorkshops.tracks} />
            </div>
          </section>
        )}

        <section className="band band--red" id="judges">
          <WaveEdge color="var(--red)" className="band__wave-top" />
          <div className="wrap split">
            <div className="split__text">
              {c.us ? (
                <>
                  <Head light kicker="Judges wanted" title="Every event needs a panel" lead="Each competitive event is scored by volunteers from the community with an official FBLA rubric. If you work in business, finance, tech or media, we'd love you on a panel." />
                  <div className="btn-row reveal"><a className="btn btn--white btn--lg" href={href.judge}>Sign up to judge <Icon name="arrow-right" size={20} /></a></div>
                </>
              ) : (
                <>
                  <Head light kicker="Judging" title="Want to judge?" lead={`This year's judges are organized by ${c.the}. Leave your name with us: the Pewaukee advisors will be in touch, and keep you in mind for the next conference Pewaukee hosts.`} />
                  <div className="btn-row reveal"><a className="btn btn--white btn--lg" href={href.judge}>Join the judge list <Icon name="arrow-right" size={20} /></a></div>
                </>
              )}
            </div>
            <div className="split__art split__art--clip reveal"><ClipboardArt /></div>
          </div>
        </section>

        <section className="band band--paper" id="where">
          <div className="wrap split">
            <div className="split__art reveal">{c.us ? <LakeMap /> : <TownMap school={c.hostSchool} city={c.hostCity} />}</div>
            <div className="split__text">
              <Head kicker="Getting there" title="Where and when" />
              <ul className="info reveal">
                <li><Icon name="school" /><div><b>Venue</b><span>{c.us ? `${site.school}, ${site.address.street}, Pewaukee` : c.known ? `${c.hostSchool}${c.hostCity ? `, ${c.hostCity}` : ""}` : "To be announced"}</span></div></li>
                <li><Icon name="calendar" /><div><b>This year</b><DateText withTime fallback="Date coming soon. It will appear here and on Instagram." /></div></li>
                <li><Icon name="clock" /><div><b>Last time</b><span>{past.date} at {past.host}{past.start ? `, starting at ${past.start}` : ""}</span></div></li>
                <li><Icon name="users" /><div><b>Registration</b><span>{rlc.registrationUrl ? <a href={rlc.registrationUrl}>Register here</a> : "Chapters register through their FBLA advisors."}</span></div></li>
              </ul>
              <div className="btn-row reveal">
                {c.mapsUrl && <a className="btn btn--ink" href={c.mapsUrl}><Icon name="map-pin" size={18} /> Open the map</a>}
                <CalMenu cal={regionalCal} what="the Regional conference" />
                <a className="btn btn--line" href={href.contact}>Ask the advisors</a>
              </div>
            </div>
          </div>
        </section>

        {rlc.schedule.length > 0 && (
          <section className="band" id="schedule">
            <div className="wrap">
              <Head kicker="The day" title="Schedule" />
              <ol className="timeline">
                {rlc.schedule.map((s) => <li key={s.time + s.what} className="reveal"><b>{s.time}</b><span>{s.what}</span></li>)}
              </ol>
            </div>
          </section>
        )}

        <CtaBand title="Compete at the conference" text="Pewaukee members: pick your event now so you're ready when the date is set.">
          <a className="btn btn--white btn--lg" href={href.compete}>Browse events <Icon name="arrow-right" size={20} /></a>
          <a className="btn btn--ghost btn--lg" href={`${href.join}#interest`}>Join the crew</a>
        </CtaBand>
      </main>
      <Footer />
    </>
  );
}
