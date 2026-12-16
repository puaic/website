import { profiles, profilePath } from "@/lib/people";
import { origin, pages } from "@/lib/content";
import { events } from "@/lib/events";
export default function sitemap() {
  return [
    "",
    ...Object.keys(pages),
    "events",
    ...profiles.map((p) => profilePath(p).slice(1)),
    ...events.filter((e) => e.published).map((e) => "events/" + e.slug),
  ].map((path) => ({ url: origin + "/" + path }));
}
