import type { Publication } from "./cms";
import type { CampaignSpotlight } from "./spotlight";

/** Only the public campaign title and its verified publication window are exposed. */
export function activeCampaigns(items: Publication[], now: number): CampaignSpotlight[] {
  return items.flatMap(({kind, data}) => {
    const start = data.start, end = data.end;
    if (kind !== "campaign" || !start || !end ||
      !Number.isFinite(Date.parse(start)) || !Number.isFinite(Date.parse(end)) ||
      Date.parse(start) > now || Date.parse(end) <= now) return [];
    return [{ title: data.title, slug: data.slug, start, end }];
  }).sort((a, b) => Date.parse(a.end) - Date.parse(b.end) || a.slug.localeCompare(b.slug));
}
