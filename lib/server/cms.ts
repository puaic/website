import { cachedPublic } from "./public-cache";
import "server-only";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { connection } from "next/server";
import { z } from "zod";
import { db, rows, transaction, Problem, verifiedTarget, type SQL } from "./db";
import { audit } from "./store";
import { authorize } from "./policy";
import { kindSchema, keySchema, validateContent } from "./cms-schema";
import type { Actor } from "./security";
import {
  references,
  visible,
  type Entry,
  type Publication,
  type Kind,
  type Content,
} from "../cms";
import { baseline } from "./baseline";
import { alumniRoles } from "../alumni";

export const cmsEnabled = () => process.env.CMS_ENABLED === "1";
type Row = {
  id: string;
  kind: Kind;
  version: number;
  live: number | null;
  deleted: number;
  payload: Content | string;
};
const decode = (v: Row["payload"]): Content =>
  typeof v === "string" ? JSON.parse(v) : v;
function map(r: Row): Entry {
  return {
    id: r.id,
    kind: r.kind,
    version: r.version,
    live: r.live,
    deleted: !!r.deleted,
    data: decode(r.payload),
  };
}
const select =
  "SELECT d.id,d.kind,d.version_no AS version,d.live_version AS live,d.deleted_at IS NOT NULL AS deleted,v.payload FROM cms_documents d JOIN cms_versions v ON v.doc_id=d.id AND v.revision=";
// One bounded read for the committee editor, including current photo drafts.
export async function profileDrafts() {
  const profiles = await rows<Row>(
    db(),
    select +
      "d.version_no WHERE d.kind='people' AND d.deleted_at IS NULL AND d.live_version IS NOT NULL LIMIT 1000",
  );
  return new Map(profiles.map((row) => [row.id, map(row)]));
}
export async function entry(id: string, c: SQL = db(), lock = false) {
  const [r] = await rows<Row>(
    c,
    select + "d.version_no WHERE d.id=?" + (lock ? " FOR UPDATE" : ""),
    [id],
  );
  return r && map(r);
}
export async function revision(id: string, n: number, c: SQL = db()) {
  const [r] = await rows<Row>(c, select + "? WHERE d.id=?", [n, id]);
  if (!r) throw new Problem("Revision not found.", 404);
  return map(r);
}
export async function catalog(
  kind: Kind | "all" | "trash",
  search: string,
  page: number,
) {
  const args: (number | string)[] = [];
  let filter =
    kind === "trash" ? "d.deleted_at IS NOT NULL" : "d.deleted_at IS NULL";
  // Keep retired documents in storage, but out of the editor catalog.
  filter += " AND d.kind <> 'research' AND NOT (d.kind='intro' AND JSON_UNQUOTE(JSON_EXTRACT(v.payload,'$.slug')) IN ('research','history'))";
  if (kind !== "all" && kind !== "trash") {
    filter += " AND d.kind=?";
    args.push(kind);
  }
  if (search) {
    filter +=
      " AND LOCATE(LOWER(?),LOWER(JSON_UNQUOTE(JSON_EXTRACT(v.payload,'$.title'))))>0";
    args.push(search);
  }
  // Alumni admin follows the same role order and numeric position as the public page.
  const ordering = kind === "alumni"
    ? "CASE JSON_UNQUOTE(JSON_EXTRACT(v.payload,'$.category')) " + alumniRoles.map(([key],i)=>"WHEN '"+key+"' THEN "+i).join(" ") + " ELSE 99 END, COALESCE(CAST(JSON_UNQUOTE(JSON_EXTRACT(v.payload,'$.alumniOrder')) AS UNSIGNED),100), JSON_UNQUOTE(JSON_EXTRACT(v.payload,'$.title')), d.id"
    : "d.updated_at DESC,d.id";
  const list = await rows<Row>(
    db(),
    select +
      "d.version_no WHERE " +
      filter +
      " ORDER BY " + ordering + " LIMIT 26 OFFSET " +
      page * 25,
    args,
  );
  return { items: list.slice(0, 25).map(map), more: list.length > 25 };
}
export async function versionList(id: string) {
  return rows<{ revision: number; created_at: Date; author_id: string }>(
    db(),
    "SELECT revision,created_at,author_id FROM cms_versions WHERE doc_id=? ORDER BY revision DESC LIMIT 50",
    [id],
  );
}
export const mutation = z.object({
  action: z.enum([
    "save",
    "publish",
    "trash",
    "restore",
    "withdraw",
    "activate",
  ]),
  id: keySchema.optional(),
  kind: kindSchema,
  version: z.number().int().min(0),
  revision: z.number().int().positive().optional(),
  data: z.unknown().optional(),
});
export type Change = z.infer<typeof mutation>;
export function editable(actor: Actor, kind: Kind) {
  authorize(actor.role, "edit");
  if (
    ["settings", "committee", "campaign"].includes(kind) &&
    actor.role !== "owner"
  )
    throw new Problem("Owner permission required.", 403);
}
export async function change(actor: Actor, x: Change) {
  await verifiedTarget();
  editable(actor, x.kind);
  const id = x.id || randomUUID();
  return transaction(async (c) => {
    const [state] = await rows<{ committee_id: string }>(
      c,
      "SELECT committee_id FROM cms_state WHERE singleton=1 FOR UPDATE",
    );
    if (!state) throw new Problem("Content store is not ready.", 503);
    const old = await entry(id, c, true);
    if (
      (x.id && !old) ||
      (!old && x.action !== "save") ||
      (old && old.kind !== x.kind) ||
      (old?.version || 0) !== x.version
    )
      throw new Problem("This item changed. Reload before editing.", 409);
    if (!old && ["home", "settings", "intro"].includes(x.kind))
      throw new Problem("Edit the existing record.");
    if (old?.deleted && x.action !== "restore")
      throw new Problem("Restore this record first.");
    if (x.action === "activate" && x.kind !== "committee")
      throw new Problem("Invalid session.");
    const data = validateContent(
      x.kind,
      x.action === "save"
        ? x.data
        : x.action === "restore" && x.revision
          ? (await revision(id, x.revision, c)).data
          : old?.data,
    );
    if (x.kind === "home" && data.spotlight?.order.length) {
      const selected = data.spotlight.order;
      if (new Set(selected).size !== selected.length)
        throw new Problem("Remove duplicate event pins.");
    }
    if (
      old &&
      ["home", "settings", "intro", "event", "committee"].includes(x.kind) &&
      data.slug !== old.data.slug
    )
      throw new Problem("This route is fixed.");
    const version = x.version + 1;
    const publishing = x.action === "publish" || x.action === "activate";
    const hiding = x.action === "trash" || x.action === "withdraw";
    if (
      hiding &&
      (state.committee_id === id ||
        ["settings", "home", "intro"].includes(x.kind))
    )
      throw new Problem("A required website record cannot be removed.");
    if (publishing && x.kind === "committee") {
      if (x.action === "publish" && !old?.live)
        throw new Problem("Activate the new session to publish it.");
      if (!data.assignments?.length)
        throw new Problem("Add committee assignments first.");
      const ids = new Set(
        (
          await rows<{ id: string }>(
            c,
            "SELECT id FROM cms_documents WHERE kind='people' AND live_version IS NOT NULL",
          )
        ).map((p) => p.id),
      );
      if (data.assignments.some((a) => !ids.has(a.personId)))
        throw new Problem("Publish each assigned profile first.");
    }
    if (
      x.kind === "event" &&
      !(await rows(c, "SELECT 1 FROM events WHERE slug=?", [data.slug])).length
    )
      throw new Problem("Choose an existing event slug.");
    if (
      publishing &&
      x.kind === "event" &&
      !(
        await rows(
          c,
          "SELECT 1 FROM events WHERE slug=? AND stage<>'draft' FOR UPDATE",
          [data.slug],
        )
      ).length
    )
      throw new Problem("Publish the event before its feature.");
    const media = [
      ...new Set(
        references(data)
          .filter((src) => src.startsWith("/api/media/"))
          .map((src) => src.slice(11)),
      ),
    ];
    if (
      media.length &&
      (
        await rows(
          c,
          "SELECT id FROM cms_media WHERE id IN (" +
            media.map(() => "?").join(",") +
            ")",
          media,
        )
      ).length !== media.length
    )
      throw new Problem("Unknown image.");
    const live = hiding ? null : publishing ? version : (old?.live ?? null);
    if (old)
      await c.execute(
        "UPDATE cms_documents SET version_no=?,live_version=?,deleted_at=?,updated_at=UTC_TIMESTAMP(3),updated_by=? WHERE id=?",
        [version, live, x.action === "trash" ? new Date() : null, actor.id, id],
      );
    else
      await c.execute(
        "INSERT INTO cms_documents VALUES(?,?,1,NULL,NULL,UTC_TIMESTAMP(3),?)",
        [id, x.kind, actor.id],
      );
    await c.execute(
      "INSERT INTO cms_versions VALUES(?,?,?,?,UTC_TIMESTAMP(3))",
      [id, version, JSON.stringify(data), actor.id],
    );
    const [owner] = await rows<{ doc_id: string }>(
      c,
      "SELECT doc_id FROM cms_routes WHERE kind=? AND slug=? FOR UPDATE",
      [x.kind, data.slug],
    );
    if (owner && owner.doc_id !== id)
      throw new Problem("This URL is reserved. Choose another slug.", 409);
    // Only published aliases may redirect. Draft URLs never enter the public route map.
    if (!owner && publishing)
      await c.execute("INSERT INTO cms_routes VALUES(?,?,?)", [
        x.kind,
        data.slug,
        id,
      ]);
    if (x.action === "activate")
      await c.execute("UPDATE cms_state SET committee_id=? WHERE singleton=1", [
        id,
      ]);
    if (publishing || hiding)
      await c.query(
        "UPDATE cms_state SET generation=generation+1 WHERE singleton=1",
      );
    await audit(c, actor, "cms." + x.action + "." + x.kind, id);
    return { id, version };
  });
}
export type SiteData = {
  items: Publication[];
  active: string;
  offline: boolean;
};
async function readPublished() {
  await verifiedTarget();
  const list = await rows<Row & { committee_id: string }>(
    db(),
    "SELECT d.id,d.kind,v.payload,s.committee_id FROM cms_documents d JOIN cms_versions v ON v.doc_id=d.id AND v.revision=d.live_version CROSS JOIN cms_state s WHERE s.singleton=1 AND d.deleted_at IS NULL ORDER BY d.updated_at DESC,d.id LIMIT 1001",
  );
  if (!list.length || list.length > 1000) throw Error();
  return {
    active: list[0].committee_id,
    offline: false,
    items: list.map((r) => ({
      id: r.id,
      kind: r.kind,
      data: decode(r.payload),
    })),
  };
}
async function readSite(shared: boolean): Promise<SiteData> {
  if (!cmsEnabled())
    return { items: baseline, active: "term-2026", offline: false };
  await connection();
  try {
    const snapshot = shared
      ? await cachedPublic("content", readPublished)
      : await readPublished();
    // Publication windows are evaluated after every cache hit.
    return {
      ...snapshot,
      items: snapshot.items.filter(
        (r) => r.kind === "committee" || visible(r.data),
      ),
    };
  } catch {
    return { items: [], active: "", offline: true };
  }
}
export const published = cache(() => readSite(false));
export const publicSite = cache(() => readSite(true));
export function overlay(site: SiteData, item: Publication): SiteData {
  return {
    ...site,
    active: item.kind === "committee" ? item.id : site.active,
    items: [item, ...site.items.filter((v) => v.id !== item.id)],
  };
}
export async function alias(kind: Kind, slug: string, site: SiteData) {
  if (!cmsEnabled() || site.offline || !/^[a-z0-9-]{1,90}$/.test(slug)) return;
  const [r] = await rows<{ doc_id: string }>(
    db(),
    "SELECT doc_id FROM cms_routes WHERE kind=? AND slug=?",
    [kind, slug],
  );
  return site.items.find((i) => i.kind === kind && i.id === r?.doc_id);
}
