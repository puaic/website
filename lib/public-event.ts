import "server-only";
import { notFound } from "next/navigation";
import { bySlug, events } from "./events";
import { configured } from "./server/security";
import { listEvents, loadEvent } from "./server/store";
import { connection } from "next/server";
import { cache } from "react";
export async function publicEvents() {
  if (!configured()) return events;
  await connection();
  try {
    return [...(await listEvents(true)), ...events];
  } catch {
    return events;
  }
}
const live = cache(async (slug: string) => {
  await connection();
  return loadEvent(slug, true);
});
export async function getEvent(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  if (process.env.NODE_ENV === "development" && slug === "demo-workshop")
    return (await import("./demo")).demo;
  return bySlug(slug) ?? (configured() ? await live(slug) : null) ?? notFound();
}
