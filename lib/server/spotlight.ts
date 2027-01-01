import "server-only";
import {
  defaults,
  selectEvents,
  summary,
  type FeedData,
  type Preferences,
} from "../spotlight";
import type { ClubEvent } from "../events";
import { publicSite } from "./cms";
import type { Publication } from "../cms";
import { activeCampaigns } from "../campaign-spotlight";
import { calendar } from "../public-event";
export function feed(
  items: ClubEvent[],
  p: Preferences = defaults,
  now = Date.now(),
  publications: Publication[] = [],
): FeedData {
  return {
    now,
    settings: { ...p, order: [] },
    campaigns: activeCampaigns(publications, now),
    events: selectEvents(items, p, now).map((e) => summary(e, p, now)),
  };
}
export async function liveFeed() {
  const [site, events] = await Promise.all([publicSite(), calendar()]);
  if (site.offline) throw Error("Spotlight unavailable");
  const settings = site.items.find((i) => i.kind === "settings")?.data;
  const home = site.items.find((i) => i.kind === "home")?.data;
  if (!settings || !home) throw Error("Missing publication settings");
  if (settings.maintenance) return feed([], { ...defaults, enabled: false });
  return feed(events, home.spotlight, Date.now(), site.items);
}
