import "server-only";
import {
  defaults,
  selectEvents,
  summary,
  type FeedData,
  type Preferences,
} from "../spotlight";
import type { ClubEvent } from "../events";
import { db, rows, verifiedTarget } from "./db";
import { listEvents } from "./store";
import type { Content } from "../cms";
export function feed(
  items: ClubEvent[],
  p: Preferences = defaults,
  now = Date.now(),
): FeedData {
  return {
    now,
    settings: { ...p, order: [] },
    events: selectEvents(items, p, now).map((e) => summary(e, p, now)),
  };
}
let pending: Promise<FeedData> | undefined;
async function load() {
  await verifiedTarget();
  const list = await rows<{ kind: string; payload: Content | string }>(
    db(),
    "SELECT d.kind,v.payload FROM cms_documents d JOIN cms_versions v ON d.id=v.doc_id AND d.live_version=v.revision WHERE d.kind IN ('home','settings') AND d.deleted_at IS NULL",
  );
  const read = (kind: string) => {
    const data = list.find((i) => i.kind === kind)?.payload;
    if (!data) throw Error();
    return typeof data === "string" ? (JSON.parse(data) as Content) : data;
  };
  if (read("settings").maintenance)
    return feed([], { ...defaults, enabled: false });
  const settings = read("home").spotlight || defaults;
  return feed(settings.enabled ? await listEvents(true, true) : [], settings);
}
export function liveFeed() {
  return (pending ??= load().finally(() => {
    pending = undefined;
  }));
}
