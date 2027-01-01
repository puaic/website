import { publicSite } from "@/lib/server/cms";
import { publicPath, isRetiredPage } from "@/lib/cms";
import { origin, pages } from "@/lib/content";
import { publicEvents } from "@/lib/public-event";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const [site, events] = await Promise.all([publicSite(),publicEvents()]);
  if (site.items.some((i) => i.kind === "settings" && i.data.maintenance))
    return [];
  return Array.from(
    new Set([
      "/",
      ...Object.keys(pages).filter((p) => p !== "news" && !isRetiredPage(p)).map((p) => "/" + p),
      "/events",
      ...site.items
        .filter((i) =>
          [
            "people",
            "projects",
            "pages",
            "gallery",
          ].includes(i.kind),
        )
        .map((i) => publicPath(i.kind, i.data.slug)),
      ...events
        .filter((e) => e.published)
        .map((e) => "/events/" + e.slug),
    ]),
  ).map((path) => ({ url: origin + path }));
}
