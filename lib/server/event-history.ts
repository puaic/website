import "server-only";
import { db, rows, Problem, type SQL } from "./db";
import { eventInput } from "./policy";
import type { ManagedEvent } from "../registration";
type History = {
  snapshot: number;
  base_revision: number;
  pending: number;
  payload: string | object;
};
export async function latest(c: SQL, slug: string, lock = false) {
  const [row] = await rows<History>(
    c,
    "SELECT snapshot,base_revision,pending,payload FROM cms_event_history WHERE event_slug=? ORDER BY snapshot DESC LIMIT 1" +
      (lock ? " FOR UPDATE" : ""),
    [slug],
  );
  return row;
}
export async function draft(event: ManagedEvent, restore?: number) {
  const head = await latest(db(), event.slug);
  const pending =
    head?.pending && head.base_revision === event.form.version
      ? head
      : undefined;
  const item = restore
    ? (
        await rows<History>(
          db(),
          "SELECT snapshot,base_revision,pending,payload FROM cms_event_history WHERE event_slug=? AND snapshot=?",
          [event.slug, restore],
        )
      )[0]
    : pending;
  if (restore && !item) throw new Problem("Unknown event version.");
  if (!item) return event;
  const saved = eventInput(
    typeof item.payload === "string" ? JSON.parse(item.payload) : item.payload,
  );
  return {
    ...event,
    ...saved,
    stage: "draft" as const,
    form: { fields: saved.form.fields, version: event.form.version },
    draftVersion: pending?.snapshot || 0,
    year: Number(saved.start.slice(0, 4)),
  };
}
export async function snapshots(slug: string) {
  return rows<{ snapshot: number; created_at: Date }>(
    db(),
    "SELECT snapshot,created_at FROM cms_event_history WHERE event_slug=? ORDER BY snapshot DESC LIMIT 50",
    [slug],
  );
}
