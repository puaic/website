import { Pattern } from "@/components/Pattern";
import Link from "@/components/FeedbackLink";
import { Share } from "@/components/EventTools";
import { Media } from "@/components/Interactive";
import { Go } from "@/components/Sections";
import { availability, date, phase, type ClubEvent } from "@/lib/events";
import { socialPortrait } from "@/lib/cloudinary";
import { Blocks } from "./Editorial";
import type { Content } from "@/lib/cms";
export function EventDetail({
  e,
  feature,
  preview = false,
}: {
  e: ClubEvent;
  feature?: Content;
  preview?: boolean;
}) {
  const status = availability(e);
  const details = [
    ["Date", date(e.start, e.year)],
    ["Venue", e.venue],
    ["Deadline", e.deadline && date(e.deadline)],
    ["Capacity", e.options?.unlimited ? "Unlimited" : e.capacity],
    ["Eligibility", e.options?.eligibility || e.eligibility],
    ["Fee", e.options?.fee || e.fee],
    ["Requirements", e.requirements],
  ];
  return (
    <div className="wrap inner">
      {process.env.NODE_ENV === "development" && e.slug === "demo-workshop" && (
        <div className="notice demo">
          Development preview · Fictional event and dates
        </div>
      )}
      <div className="eventHead">
        <div>
          <Go href="/events">All events</Go>
          <h1>{e.title}</h1>
          <small>
            {e.category} ·{" "}
            {phase(e) === "Past"
              ? e.archived
                ? "Archived"
                : "Completed"
              : phase(e)}
          </small>
        </div>
        <div className="visual banner">
          {e.options?.poster ? (
            <Media
              src={e.options.poster}
              alt={e.options.alt || e.title}
              priority
            />
          ) : feature?.image ? (
            <Media
              src={socialPortrait(feature.image)}
              alt={feature.alt || e.title}
              priority
            />
          ) : e.image ? (
            <Media src={e.image} alt={e.title} priority />
          ) : (
            <Pattern kind={e.category === "Workshop" ? "about" : "events"} />
          )}
        </div>
      </div>
      <div className="eventBody">
        <article>
          <h2>Event overview</h2>
          <p>{e.description}</p>
          {e.notice && <Go href={e.notice}>Original notice (PDF)</Go>}
          {e.speakers && (
            <>
              <h3>Speakers</h3>
              <p>{e.speakers.join(", ")}</p>
            </>
          )}
          {e.schedule && (
            <>
              <h3>Schedule · Dhaka</h3>
              {e.schedule.map((s) => (
                <p key={s}>{s}</p>
              ))}
            </>
          )}
          {e.faq && (
            <>
              <h3>Questions</h3>
              {e.faq.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </>
          )}
          {feature && (
            <section>
              <h2>{feature.title}</h2>
              <p>{feature.summary}</p>
              <Blocks
                data={{
                  ...feature,
                  image: e.options?.poster ? feature.image : undefined,
                }}
              />
              {feature.image && feature.caption && <p>{feature.caption}</p>}
              {feature.achievements && (
                <>
                  <h3>Achievements</h3>
                  <p>{feature.achievements}</p>
                </>
              )}
            </section>
          )}
          {!preview && <Share />}
        </article>
        <aside className="panel">
          <small>{status}</small>
          <dl>
            {details.map(
              ([key, value]) =>
                value != null && (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ),
            )}
          </dl>
          {!preview && status === "Fully booked" && e.options?.waitlist && (
            <Link className="btn" href={"/events/" + e.slug + "/register"}>
              Join waitlist
            </Link>
          )}
          {!preview && status === "Registration open" && (
            <Link className="btn" href={"/events/" + e.slug + "/register"}>
              {e.slug === "demo-workshop"
                ? "Preview registration"
                : "Register for this event"}
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
