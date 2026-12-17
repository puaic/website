import { EventBrowser } from "@/components/EventTools";
import { Intro, Go } from "@/components/Sections";
import { phase } from "@/lib/events";
import { publicEvents } from "@/lib/public-event";
export const metadata = {
  title: "Events",
  alternates: { canonical: "/events" },
  openGraph: {
    title: "Events | PUAIC",
    url: "/events",
    description:
      "Explore workshops, hackathons and the event archive at Presidency University.",
    images: ["/brand/wordmark.png"],
  },
  description: "PUAIC events and workshop archive in Dhaka.",
};
export default async function Events({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const items = (await publicEvents()).filter((e) => e.published);
  return (
    <div className="wrap inner">
      <Intro
        title="Events"
        label="Campus calendar"
        copy={
          items.some((e) => phase(e) === "Upcoming")
            ? "Find the next workshop, competition or technical session."
            : "No upcoming events announced. Explore our past workshops, announcements and hackathons."
        }
      />
      {process.env.NODE_ENV === "development" && (
        <div className="notice demo">
          Development only · Fictional workshop{" "}
          <Go href="/events/demo-workshop">Try registration preview</Go>
        </div>
      )}
      <EventBrowser key={view || "all"} items={items} past={view === "past"} />
    </div>
  );
}
