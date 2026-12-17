import { getEvent } from "@/lib/public-event";
import { availability, date } from "@/lib/events";
import { Go } from "@/components/Sections";
import { Registration } from "@/components/Registration";
export const metadata = {
  title: "Event registration",
  robots: { index: false },
};
export default async function Register({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const e = await getEvent(params);
  const waiting = e.options?.waitlist && availability(e) === "Fully booked";
  return (
    <div className="wrap inner formPage">
      <Go href={"/events/" + e.slug}>Event details</Go>
      <h1>{e.title}</h1>
      <p>
        {date(e.start, e.year)} · {e.venue || e.category}
      </p>
      {e.form && (availability(e) === "Registration open" || waiting) ? (
        <Registration
          fields={e.form.fields}
          target={
            e.slug === "demo-workshop"
              ? undefined
              : { slug: e.slug, version: e.form.version, waitlist: !!waiting }
          }
        />
      ) : (
        <div className="notice">
          {availability(e) === "Registration open"
            ? "Registration unavailable"
            : availability(e)}
        </div>
      )}
    </div>
  );
}
