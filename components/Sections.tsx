import { T } from "@/components/Language";
import Link from "@/components/FeedbackLink";
import {
  ArrowUpRight,
  ArrowRight,
  Layers,
  Orbit,
  ScanLine,
} from "lucide-react";
import { announcements, gallery, projects, type Project } from "@/lib/content";
import {
  date,
  events,
  phase,
  type ClubEvent,
  availability,
} from "@/lib/events";
import { Albums, Media, Topics } from "./Interactive";
import { Pattern } from "./Pattern";
import { profiles, profilePath } from "@/lib/people";
export function Go({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link className="textLink" href={href}>
      {children}
      <ArrowUpRight size={18} />
    </Link>
  );
}
export function Title({
  title,
  copy,
}: {
  label: string;
  title: string;
  copy?: string;
}) {
  return (
    <div className="title">
      <h2><T>{title}</T></h2>
      {copy && <p><T>{copy}</T></p>}
    </div>
  );
}
export function PageHeading({ title, trail, copy }: {
  title: string;
  trail: string;
  copy?: string;
}) {
  return (
    <>
    <div className="pageHeading">
      <nav className="pageBreadcrumb" aria-label="Breadcrumb">
        <Link href="/"><T>Home</T></Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page"><T>{trail}</T></span>
      </nav>
      <h1><T>{title}</T></h1>
    </div>
    {copy && <p className="pageDescription"><T>{copy}</T></p>}
    </>
  );
}
export function Intro({
  title,
  copy,
  trail,
}: {
  title: string;
  copy: string;
  label?: string;
  kind?: string;
  trail?: string;
}) {
  if (trail) return <PageHeading title={title} trail={trail} copy={copy} />;
  return (
    <div className="intro compactIntro">
      <h1><T>{title}</T></h1>
      <p><T>{copy}</T></p>
    </div>
  );
}
export function About() {
  return (
    <div className="split about">
      <div>
        <Title
          label="About PUAIC"
          title="Learning AI together"
          copy="PUAIC is the official AI student organization of the Department of Computer Science & Engineering at Presidency University. We bring research questions into workshops, competitions and collaborative projects."
        />
        <Go href="/about"><T>About the club</T></Go>
      </div>
      <div className="principles">
        <div>
          <Layers />
          <div>
            <h3><T>Our mission</T></h3>
            <p><T>
              Help students turn AI concepts into working experiments through
              research and practical training.
            </T></p>
          </div>
        </div>
        <div>
          <Orbit />
          <div>
            <h3><T>Our vision</T></h3>
            <p><T>
              A community where students can use artificial intelligence to
              solve problems they see around them.
            </T></p>
          </div>
        </div>
      </div>
    </div>
  );
}
export function Areas() {
  return (
    <>
      <Title label="Areas of interest" title="Explore the field" />
      <Topics />
    </>
  );
}
export function EventRow({ event: e }: { event: ClubEvent }) {
  return (
    <Link className="eventRow" data-phase={phase(e)} href={"/events/" + e.slug}>
      <div className="eventCover">
        <T>{e.image ? (
          <Media src={e.image} alt={e.title} />
        ) : (
          <Pattern kind={e.category === "Workshop" ? "about" : "events"} />
        )}</T>
      </div>
      <span className="mono"><T>{date(e.start, e.year)}</T></span>
      <div>
        <small><T>{e.category}</T></small>
        <h3><T>{e.title}</T></h3>
        {e.venue && <p><T>{e.venue}</T></p>}
      </div>
      <span className="eventStatus">
        <T>{e.category === "Announcement" && e.archived
          ? "Archived notice"
          : e.cancelled
            ? "Cancelled"
            : phase(e) + " · " + availability(e)}</T>
      </span>
      <ArrowUpRight />
    </Link>
  );
}
export function Showcase({
  items = events,
  recaps = [],
}: {
  items?: ClubEvent[];
  recaps?: string[];
}) {
  const live = items.filter(
    (e) => e.published && ["Ongoing", "Upcoming"].includes(phase(e)),
  );
  const featured = live[0];
  const past = items.filter(
    (e) => e.published && phase(e) === "Past" && e.category !== "Announcement",
  );
  const bySlug = new Map(past.map((e) => [e.slug, e]));
  const highlights = recaps.flatMap((slug) => bySlug.get(slug) ?? []);
  return (
    <>
      <div className="between">
        <Title
          label="On campus"
          title={featured ? "Featured events" : "From the event archive"}
        />
        <Go href="/events"><T>All events</T></Go>
      </div>
      <T>{featured ? (
        <div className="split">
          <div className="visual">
            <T>{featured.image ? (
              <Media src={featured.image} alt={featured.title} />
            ) : (
              <Pattern kind="events" />
            )}</T>
          </div>
          <div>
            <small>
              <T>{featured.category}</T> · <T>{date(featured.start, featured.year)}</T>
            </small>
            <h3><T>{featured.title}</T></h3>
            <p>
              <T>{featured.venue}</T> · {availability(featured)}
            </p>
            <p><T>{featured.description}</T></p>
            {featured.deadline && <p><T>Deadline: </T><T>{date(featured.deadline)}</T></p>}
            <Go href={"/events/" + featured.slug}><T>Event details</T></Go>
          </div>
        </div>
      ) : null}</T>
      {[
        ...live.slice(1, 3),
        ...highlights,
        ...(featured ? [] : past.filter((e) => !highlights.includes(e))),
      ]
        .slice(0, 3)
        .map((e) => (
          <EventRow key={e.slug} event={e} />
        ))}
    </>
  );
}
export function Projects({ items = projects }: { items?: Project[] } = {}) {
  return items.map((p) => (
    <article className="split project" key={p.title}>
      <div className="visual">
        {p.image && <Media src={p.image} alt={p.title} />}
      </div>
      <div>
        <Title label="Project spotlight" title={p.title} copy={p.copy} />
        <div className="tags">
          {p.tech.map((t) => (
            <span key={t}><T>{t}</T></span>
          ))}
        </div>
        {p.domain && <p><T>{p.domain}</T></p>}
        {p.status && <small><T>{p.status}</T></small>}
        {p.team?.map((t) => {
          const person = profiles.find((v) => v.id === t.personId);
          return person ? (
            <Go key={person.id} href={profilePath(person)}>
              <T>{person.fullName}</T>
              {t.role && " · " + t.role}
            </Go>
          ) : null;
        })}
        <div className="actions">
          {p.event && <Go href={"/events/" + p.event}><T>View challenge</T></Go>}
          {p.github && <Go href={p.github}><T>GitHub</T></Go>}
          {p.paper && <Go href={p.paper}><T>Paper</T></Go>}
          {p.demo && <Go href={p.demo}><T>Demo</T></Go>}
        </div>
      </div>
    </article>
  ));
}
export function Research() {
  return (
    <div className="split research">
      <div>
        <Title
          label="Research & innovation"
          title="Beyond accuracy"
          copy="A model can score well overall and still fail for a particular community. How do dataset choices, evaluation methods and human oversight change the outcome?"
        />
        <Go href="/research"><T>Research interests</T></Go>
      </div>
      <div className="matrix" aria-hidden>
        {Array.from({ length: 240 }, (_, i) => (
          <i
            key={i}
            style={{
              opacity: (
                0.12 +
                0.85 * Math.abs(Math.cos(i * 1.74) * Math.sin(i * 0.16))
              ).toFixed(3),
            }}
          />
        ))}
      </div>
    </div>
  );
}
export function Gallery() {
  return gallery.length ? (
    <Albums images={gallery} />
  ) : (
    <div className="notice">
      <ScanLine /><T>
      No event photos published yet.</T><T>{" "}</T>
      <Go href="/events?view=past"><T>Browse activities</T></Go>
    </div>
  );
}
export function News() {
  return announcements.map((n) => (
    <div className="article" key={n.title}>
      <small><T>{n.category}</T></small>
      <h3><T>{n.title}</T></h3>
      <p><T>{n.copy}</T></p>
      <Go href={n.href}><T>{n.action}</T></Go>
    </div>
  ));
}
export function Involve() {
  return (
    <div className="involve">
      <Title
        label="Get involved"
        title="Bring your next question."
        copy="Join a workshop, suggest a research question or find collaborators for a project at Presidency University."
      />
      <div className="actions">
        <Link className="btn" href="/events"><T>
          Explore events </T><ArrowRight />
        </Link>
        <Go href="/membership"><T>Membership information</T></Go>
      </div>
    </div>
  );
}
