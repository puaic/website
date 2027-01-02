import { T } from "@/components/Language";
import { Pattern } from "@/components/Pattern";
import Link from "@/components/FeedbackLink";
import { Share } from "@/components/EventTools";
import { Media } from "@/components/Interactive";
import { Go } from "@/components/Sections";
import { availability, date, phase, type ClubEvent } from "@/lib/events";
import { socialPortrait } from "@/lib/cloudinary";
import { Blocks } from "./Editorial";
import { EventSeries } from "./EventSeries";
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
  if(e.options?.sessions?.length)return <EventSeries e={e} feature={feature} preview={preview}/>;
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
        <div className="notice demo"><T>
          Development preview · Fictional event and dates
        </T></div>
      )}
      <div className="eventHead">
        <div>
          <Go href="/events"><T>All events</T></Go>
          <h1><T>{e.title}</T></h1>
          <small>
            <T>{e.category}</T> ·<T>{" "}</T>
            <T>{phase(e) === "Past"
              ? e.archived
                ? "Archived"
                : "Completed"
              : phase(e)}</T>
          </small>
        </div>
        <div className="visual banner">
          <T>{e.options?.poster ? (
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
          )}</T>
        </div>
      </div>
      <div className="eventBody">
        <article>
          <h2><T>Event overview</T></h2>
          <p><T>{e.description}</T></p>
          {e.notice && <Go href={e.notice}><T>Original notice (PDF)</T></Go>}
          {e.speakers && (
            <>
              <h3><T>Speakers</T></h3>
              <p><T>{e.speakers.join(", ")}</T></p>
            </>
          )}
          {e.schedule && (
            <>
              <h3><T>Schedule · Dhaka</T></h3>
              {e.schedule.map((s) => (
                <p key={s}><T>{s}</T></p>
              ))}
            </>
          )}
          {e.faq && (
            <>
              <h3><T>Questions</T></h3>
              {e.faq.map(([q, a]) => (
                <details key={q}>
                  <summary><T>{q}</T></summary>
                  <p><T>{a}</T></p>
                </details>
              ))}
            </>
          )}
          {feature && (
            <section>
              <h2><T>{feature.title}</T></h2>
              <p><T>{feature.summary}</T></p>
              <Blocks
                data={{
                  ...feature,
                  image: e.options?.poster ? feature.image : undefined,
                }}
              />
              {feature.image && feature.caption && <p><T>{feature.caption}</T></p>}
              {feature.achievements && (
                <>
                  <h3><T>Achievements</T></h3>
                  <p><T>{feature.achievements}</T></p>
                </>
              )}
            </section>
          )}
          {!preview && <Share />}
        </article>
        <aside className="panel">
          <small><T>{status}</T></small>
          <dl>
            {details.map(
              ([key, value]) =>
                value != null && (
                  <div key={key}>
                    <dt><T>{key}</T></dt>
                    <dd><T>{value}</T></dd>
                  </div>
                ),
            )}
          </dl>
          {!preview && status === "Fully booked" && e.options?.waitlist && (
            <Link className="btn" href={"/events/" + e.slug + "/register"}><T>
              Join waitlist
            </T></Link>
          )}
          {!preview && status === "Registration open" && (
            <Link className="btn" href={"/events/" + e.slug + "/register"}>
              <T>{e.slug === "demo-workshop"
                ? "Preview registration"
                : "Register for this event"}</T>
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
