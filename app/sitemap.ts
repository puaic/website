import { origin, pages } from "@/lib/content";
import { events } from "@/lib/events";
export default function sitemap() {
  return [
    "",
    ...Object.keys(pages),
    "events",
    ...events.filter((e) => e.published).map((e) => "events/" + e.slug),
  ].map((path) => ({ url: origin + "/" + path }));
}
