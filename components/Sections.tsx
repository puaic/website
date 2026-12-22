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
  label,
  title,
  copy,
}: {
  label: string;
  title: string;
  copy?: string;
}) {
  return (
    <div className="title">
      <div className="eyebrow">{label}</div>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  );
}
export function Intro({
  title,
  copy,
  label = "PUAIC",
  kind = "events",
}: {
  title: string;
  copy: string;
  label?: string;
  kind?: string;
}) {
  return (
    <div className="intro">
      <div className="atlasPlate" aria-hidden="true">
        <Pattern kind={kind} />
      </div>
      <div className="eyebrow">{label}</div>
      <h1>{title}</h1>
      <p>{copy}</p>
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
        <Go href="/about">About the club</Go>
      </div>
      <div className="principles">
        <div>
          <Layers />
          <div>
            <h3>Our mission</h3>
            <p>
              Help students turn AI concepts into working experiments through
              research and practical training.
            </p>
          </div>
        </div>
        <div>
          <Orbit />
          <div>
            <h3>Our vision</h3>
            <p>
              A community where students can use artificial intelligence to
              solve problems they see around them.
            </p>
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
        {e.image ? (
          <Media src={e.image} alt={e.title} />
        ) : (
          <Pattern kind={e.category === "Workshop" ? "about" : "events"} />
        )}
      </div>
      <span className="mono">{date(e.start, e.year)}</span>
      <div>
        <small>{e.category}</small>
        <h3>{e.title}</h3>
        {e.venue && <p>{e.venue}</p>}
      </div>
      <span className="eventStatus">
        {e.category === "Announcement" && e.archived
          ? "Archived notice"
          : e.cancelled
            ? "Cancelled"
            : phase(e) + " · " + availability(e)}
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
        <Go href="/events">All events</Go>
      </div>
      {featured ? (
        <div className="split">
          <div className="visual">
            {featured.image ? (
              <Media src={featured.image} alt={featured.title} />
            ) : (
              <Pattern kind="events" />
            )}
          </div>
          <div>
            <small>
              {featured.category} · {date(featured.start, featured.year)}
            </small>
            <h3>{featured.title}</h3>
            <p>
              {featured.venue} · {availability(featured)}
            </p>
            <p>{featured.description}</p>
            {featured.deadline && <p>Deadline: {date(featured.deadline)}</p>}
            <Go href={"/events/" + featured.slug}>Event details</Go>
          </div>
        </div>
      ) : null}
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
            <span key={t}>{t}</span>
          ))}
        </div>
        {p.domain && <p>{p.domain}</p>}
        {p.status && <small>{p.status}</small>}
        {p.team?.map((t) => {
          const person = profiles.find((v) => v.id === t.personId);
          return person ? (
            <Go key={person.id} href={profilePath(person)}>
              {person.fullName}
              {t.role && " · " + t.role}
            </Go>
          ) : null;
        })}
        <div className="actions">
          {p.event && <Go href={"/events/" + p.event}>View challenge</Go>}
          {p.github && <Go href={p.github}>GitHub</Go>}
          {p.paper && <Go href={p.paper}>Paper</Go>}
          {p.demo && <Go href={p.demo}>Demo</Go>}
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
        <Go href="/research">Research interests</Go>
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
      <ScanLine />
      No event photos published yet.{" "}
      <Go href="/events?view=past">Browse activities</Go>
    </div>
  );
}
export function News() {
  return announcements.map((n) => (
    <div className="article" key={n.title}>
      <small>{n.category}</small>
      <h3>{n.title}</h3>
      <p>{n.copy}</p>
      <Go href={n.href}>{n.action}</Go>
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
        <Link className="btn" href="/events">
          Explore events <ArrowRight />
        </Link>
        <Go href="/membership">Membership information</Go>
      </div>
    </div>
  );
}
