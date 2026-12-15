import { EventBrowser } from "@/components/EventTools";
import { Intro, Go } from "@/components/Sections";
import { events, phase } from "@/lib/events";
export const metadata = {
  title: "Events",
  description: "PUAIC events and workshop archive in Dhaka.",
};
export default async function Events({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const items = events.filter((e) => e.published);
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
      <EventBrowser
        key={(await searchParams).view || "all"}
        items={items}
        past={(await searchParams).view === "past"}
      />
    </div>
  );
}
