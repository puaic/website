import { gallery, type Photo } from "./content";
import type { Publication } from "./cms";
import { socialPortrait } from "./cloudinary";
export function galleryPhotos(items: Publication[], publicEvents: Set<string>) {
  const photos: Photo[] = [...gallery];
  for (const { kind, data: d } of items) {
    if (kind !== "gallery" && !(kind === "event" && publicEvents.has(d.slug)))
      continue;
    const saved = [
      ...(d.image
        ? [{ value: d.image, text: d.alt || d.title, caption: d.caption }]
        : []),
      ...(d.blocks || []).filter((b) => b.kind === "image"),
    ];
    for (const p of saved)
      if (p.text)
        photos.push({
          src: p.value.startsWith("v") ? socialPortrait(p.value) : p.value,
          alt: p.text,
          caption: p.caption,
          album: d.title,
          category:
            d.category ||
            (kind === "event" ? "Event recaps" : "Club activities"),
        });
  }
  const seen = new Set<string>();
  return photos.filter((p) => {
    const key = JSON.stringify([p.album, p.src]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
