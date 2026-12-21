import { Albums } from "./Interactive";
import { Gallery } from "./Sections";
import type { SiteData } from "@/lib/server/cms";
import { publicEvents } from "@/lib/public-event";
import { galleryPhotos } from "@/lib/gallery";
export async function PublishedGallery({ site }: { site: SiteData }) {
  const events = site.items.some((i) => i.kind === "event")
    ? await publicEvents()
    : [];
  const photos = galleryPhotos(
    site.items,
    new Set(events.filter((e) => e.published).map((e) => e.slug)),
  );
  return photos.length ? <Albums images={photos} /> : <Gallery />;
}
