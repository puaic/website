import { Pattern } from "@/components/Pattern";
import Link from "next/link";
import { Share } from "@/components/EventTools";
import { Media } from "@/components/Interactive";
import { Go } from "@/components/Sections";
import { availability, date, phase } from "@/lib/events";
import { getEvent } from "@/lib/public-event";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const e = await getEvent(params);
  return {
    title: e.title,
    alternates: { canonical: "/events/" + e.slug },
    robots: { index: e.slug !== "demo-workshop" },
    description: e.description,
    openGraph: {
      title: e.title,
      description: e.description,
      url: "/events/" + e.slug,
      images: [e.image || "/brand/wordmark.png"],
    },
  };
}
export default async function Detail({ params }: Props) {
  const e = await getEvent(params),
    status = availability(e);
  const details = [
    ["Date", date(e.start, e.year)],
    ["Venue", e.venue],
    ["Deadline", e.deadline && date(e.deadline)],
    ["Capacity", e.capacity],
    ["Eligibility", e.eligibility],
    ["Fee", e.fee],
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
            {e.category} · {phase(e) === "Past" ? "Archived" : phase(e)}
          </small>
        </div>
        <div className="visual banner">
          {e.image ? (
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
          <Share />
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
          {status === "Registration open" && (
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
