import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Mail,
  Layers,
  Orbit,
  ScanLine,
} from "lucide-react";
import {
  announcements,
  gallery,
  groups,
  members,
  projects,
  socials,
  type Member,
} from "@/lib/content";
import {
  date,
  events,
  phase,
  type ClubEvent,
  availability,
} from "@/lib/events";
import { Lightbox, Media, Portrait, Topics } from "./Interactive";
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
}: {
  title: string;
  copy: string;
  label?: string;
}) {
  return (
    <div className="intro">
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
          title="A campus lab for curious minds."
          copy="Founded in 2022 at Presidency University in Dhaka, PUAIC brings students together to study AI, build models and test ideas through workshops and hackathons."
        />
        <Go href="/history">Our history</Go>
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
    <Link className="eventRow" href={"/events/" + e.slug}>
      <span className="mono">{date(e.start, e.year)}</span>
      <div>
        <small>{e.category}</small>
        <h3>{e.title}</h3>
        {e.venue && <p>{e.venue}</p>}
      </div>
      <span>
        {phase(e)} · {availability(e)}
      </span>
      <ArrowUpRight />
    </Link>
  );
}
export function Showcase() {
  const live = events.filter(
    (e) => e.published && ["Ongoing", "Upcoming"].includes(phase(e)),
  );
  const featured = live[0];
  return (
    <>
      <div className="between">
        <Title label="On campus" title="Featured events" />
        <Go href="/events">All events</Go>
      </div>
      {featured ? (
        <div className="split">
          <div className="visual">
            {featured.image && (
              <Media src={featured.image} alt={featured.title} />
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
      ) : (
        <div className="notice">
          <CalendarDays /> No upcoming events announced. Browse highlights from
          the archive.
        </div>
      )}
      {(featured
        ? live.slice(1)
        : events.filter((e) => e.published && phase(e) === "Past")
      )
        .slice(0, 3)
        .map((e) => (
          <EventRow key={e.slug} event={e} />
        ))}
    </>
  );
}
export function Projects() {
  return projects.map((p) => (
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
        {p.team && <p>{p.team.join(", ")}</p>}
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
          copy="What would make a prediction trustworthy? Start with the Titanic challenge. Check which passengers are missing data, compare models and ask whose outcomes are harder to predict."
        />
        <Go href="/projects">Explore the problem</Go>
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
    <Lightbox images={gallery} />
  ) : (
    <div className="notice">
      <ScanLine />
      No event photos published yet.{" "}
      <Go href="/events?view=past">Browse activities</Go>
    </div>
  );
}
export function People({ preview = false }: { preview?: boolean }) {
  function profiles(rows: Member[]) {
    return (
      <div className="profiles">
        {rows
          .sort((a, b) => a.order - b.order)
          .map((m, i) => (
            <article key={i}>
              <Portrait src={m.image} name={m.name} focus={m.focus} />
              <div>
                <h3>{m.name || m.role}</h3>
                <p>{m.name ? m.role : "To be confirmed"}</p>
                {m.department && <p>{m.department}</p>}
                {m.term && <small>{m.term}</small>}
                {(m.bio || m.links) && (
                  <details>
                    <summary>Profile</summary>
                    <p>{m.bio}</p>
                    {m.links?.map(([text, url]) => (
                      <Go href={url} key={url}>
                        {text}
                      </Go>
                    ))}
                  </details>
                )}
              </div>
            </article>
          ))}
      </div>
    );
  }
  if (preview) {
    const selected = members.filter(
      (m) => m.name && !m.previous && groups.slice(0, 2).includes(m.group),
    );
    return (
      <>
        <div className="between">
          <Title label="Community" title="People behind PUAIC" />
          <Go href="/people">Full directory</Go>
        </div>
        {selected.length ? (
          profiles(selected.slice(0, 3))
        ) : (
          <p>
            Faculty and student leadership profiles will appear once the new
            roster is confirmed.
          </p>
        )}
      </>
    );
  }
  const previous = members.filter((m) => m.previous && m.term);
  return (
    <>
      {groups.map((g) => (
        <section key={g} className="group">
          <h2>{g}</h2>
          {profiles(members.filter((m) => !m.previous && m.group === g))}
        </section>
      ))}
      <section className="group">
        <h2>Previous committees</h2>
        {previous.length ? (
          [...new Set(previous.map((m) => m.term))].map((term) => (
            <div key={term}>
              <h3>{term}</h3>
              {profiles(previous.filter((m) => m.term === term))}
            </div>
          ))
        ) : (
          <p>No confirmed committee terms are published yet.</p>
        )}
      </section>
    </>
  );
}
export function News() {
  return announcements.map((n) => (
    <div className="article" key={n.title}>
      <small>Club announcement</small>
      <h3>{n.title}</h3>
      <p>{n.copy}</p>
      <Go href={n.href}>Membership information</Go>
    </div>
  ));
}
export function Involve() {
  return (
    <div className="involve">
      <Title
        label="Get involved"
        title="Bring your next question."
        copy="Membership applications are closed. You can still explore events and reach out about projects."
      />
      <div className="actions">
        <Link className="btn" href="/events">
          Explore events <ArrowRight />
        </Link>
        <Go href="/contact">Contact the club</Go>
      </div>
    </div>
  );
}
export function Contact() {
  return (
    <div className="split">
      <div>
        <h2>Presidency University</h2>
        <p>Gulshan 2, Dhaka, Bangladesh</p>
        <a href="mailto:puaic@pu.edu.bd" className="btn">
          <Mail /> puaic@pu.edu.bd
        </a>
        <p>
          <a href="tel:+8801580595815">+880 1580 595815</a>
        </p>
      </div>
      <div>
        {socials.map(([n, u]) => (
          <div key={u} className="article">
            <Go href={u}>{n}</Go>
          </div>
        ))}
      </div>
    </div>
  );
}
