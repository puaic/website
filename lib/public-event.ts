import { cachedPublic } from "./server/public-cache";
import "server-only";
import { notFound } from "next/navigation";
import { bySlug, events } from "./events";
import { configured } from "./server/security";
import { listEvents, loadEvent } from "./server/store";
import { connection } from "next/server";
import { verifiedTarget } from "./server/db";
import { cache } from "react";
async function readCalendar() {
  if (process.env.CMS_ENABLED === "1") await verifiedTarget();
  return listEvents(true);
}
export const calendar = cache(() =>
  process.env.CMS_ENABLED === "1"
    ? cachedPublic("events", readCalendar)
    : readCalendar(),
);
export const publicEvents = cache(async () => {
  if (!configured()) return events;
  await connection();
  try {
    return [...(await calendar()), ...events];
  } catch {
    return events;
  }
});
const live = cache(async (slug: string) => {
  await connection();
  try {
    if (process.env.CMS_ENABLED === "1") await verifiedTarget();
    return await loadEvent(slug, true);
  } catch {
    return null;
  }
});
export async function getEvent(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  if (process.env.NODE_ENV === "development" && slug === "demo-workshop")
    return (await import("./demo")).demo;
  return bySlug(slug) ?? (configured() ? await live(slug) : null) ?? notFound();
}
