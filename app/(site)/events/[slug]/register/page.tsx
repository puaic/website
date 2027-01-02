import { T } from "@/components/Language";
import { getEvent } from "@/lib/public-event";
import { availability, date } from "@/lib/events";
import { Go } from "@/components/Sections";
import { Registration } from "@/components/Registration";
import { RegistrationDeadline } from "@/components/RegistrationDeadline";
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
      <Go href={"/events/" + e.slug}><T>Event details</T></Go>
      <h1><T>{e.title}</T></h1>
      <p>
        {e.options?.seriesPeriod||date(e.start, e.year)} · <T>{e.venue || e.category}</T>
      </p>
      <T>{e.form && (availability(e) === "Registration open" || waiting) ? (
        <Registration
          fields={e.form.fields}
          series={e.options?.sessions?.length?{sessions:e.options.sessions,booked:e.sessionBooked,bundle:e.options.seriesBundleFee}:undefined}
          deadlineBanner={e.deadline ? <RegistrationDeadline title={e.title} end={e.deadline} event/> : undefined}
          target={
            e.slug === "demo-workshop"
              ? undefined
              : { slug: e.slug, version: e.form.version, waitlist: !!waiting }
          }
        />
      ) : (
        <div className="notice">
          <T>{availability(e) === "Registration open"
            ? "Registration unavailable"
            : availability(e)}</T>
        </div>
      )}</T>
    </div>
  );
}
