import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { db, Problem, rows, transaction, verifiedTarget } from "./db";
import { audit } from "./store";
import { authorize } from "./policy";
import type { Actor } from "./security";
import { provider } from "./media";

const resource = z.object({
  asset_id: z.string().regex(/^[a-f0-9]{32}$/i),
  asset_folder: z.string().max(512),
  public_id: z
    .string()
    .min(1)
    .max(240)
    .regex(/^[\p{L}\p{N} _.-]+(?:\/[\p{L}\p{N} _.-]+)*$/u)
    .refine((s) =>
      s.split("/").every((p) => p !== "." && p !== ".." && p.trim()),
    ),
  resource_type: z.literal("image"),
  type: z.literal("upload"),
  format: z.enum(["jpg", "jpeg", "webp", "png", "avif"]),
  bytes: z.number().int().positive().max(20000000),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  version: z.number().int().positive(),
  display_name: z.string().optional(),
  access_mode: z.literal("public").optional(),
  access_control: z.array(z.unknown()).max(0).optional().nullable(),
});
// One confirmed roster filename outside the club folder. Never import the whole root.
const loosePortrait = "f9234e724f5a8bbd01c4402afc1d14d7";
export function eligibleAsset(raw: unknown, production: boolean) {
  const result = resource.safeParse(raw);
  if (!result.success) return;
  const a = result.data;
  if (
    a.width * a.height > 50000000 ||
    /^(samples?\/|cld-sample|main-sample$|sample$)/i.test(a.public_id)
  )
    return;
  if (
    !/^puaic(?:\/|$)/i.test(a.asset_folder) &&
    !(
      production &&
      !a.asset_folder &&
      a.asset_id === loosePortrait &&
      a.public_id === "maliha-mafroza-sara"
    )
  )
    return;
  return a;
}
export async function syncPage(actor: Actor, cursor?: string) {
  authorize(actor.role, "edit");
  await verifiedTarget();
  const cfg = provider();
  if (!cfg) throw new Problem("Cloudinary is not connected.", 503);
  const production = cfg.scope === "production";
  const response = await fetch(
    "https://api.cloudinary.com/v1_1/" + cfg.cloud + "/resources/search",
    {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      headers: {
        "Content-Type": "application/json",
        Authorization:
          "Basic " + Buffer.from(cfg.key + ":" + cfg.secret).toString("base64"),
      },
      body: JSON.stringify({
        expression:
          'resource_type:image AND type:upload AND (asset_folder:puaic/* OR asset_folder="puaic"' +
          (production ? ' OR public_id="maliha-mafroza-sara"' : "") +
          ")",
        max_results: 50,
        next_cursor: cursor,
      }),
    },
  );
  if (!response.ok)
    throw new Problem(
      response.status === 429
        ? "Cloudinary limit reached. Try later."
        : "Unable to read Cloudinary. Check media permissions.",
      503,
    );
  const page = z
    .object({
      resources: z.array(z.unknown()).max(50),
      next_cursor: z.string().max(2048).optional(),
    })
    .parse(await response.json());
  const assets = page.resources.flatMap(
    (r) => eligibleAsset(r, production) ?? [],
  );
  let imported = 0;
  if (assets.length)
    await transaction(async (c) => {
      // Serialize sync batches. Existing revisions and their references are immutable.
      await rows(
        c,
        "SELECT singleton FROM cms_state WHERE singleton=1 FOR UPDATE",
      );
      const ids = assets.map((a) => a.asset_id),
        marks = ids.map(() => "?").join(",");
      const known = await rows<{ asset_id: string; public_id: string }>(
        c,
        "SELECT asset_id,public_id FROM cms_media WHERE asset_id IN (" +
          marks +
          ") OR public_id IN (" +
          marks +
          ")",
        [...ids, ...assets.map((a) => a.public_id)],
      );
      const fresh = assets.filter(
        (a) =>
          !known.some(
            (k) => k.asset_id === a.asset_id || k.public_id === a.public_id,
          ),
      );
      if (!fresh.length) return;
      await c.execute(
        "INSERT INTO cms_media (id,asset_id,public_id,asset_version,digest,byte_size,alt,uploader,uploaded_at) VALUES " +
          fresh.map(() => "(?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3))").join(","),
        fresh.flatMap((a) => [
          randomUUID(),
          a.asset_id,
          a.public_id,
          a.version,
          createHash("sha256")
            .update("dashboard:" + a.asset_id)
            .digest("hex"),
          a.bytes,
          (a.display_name?.trim() || a.public_id.split("/").pop()!)
            .replace(/[-_]/g, " ")
            .slice(0, 240),
          actor.id,
        ]),
      );
      imported = fresh.length;
      await audit(c, actor, "media.sync", String(imported));
    });
  return { imported, next: page.next_cursor };
}
export async function mediaPage(q: string, page: number) {
  return rows<{ id: string; alt: string }>(
    db(),
    "SELECT id,alt FROM cms_media WHERE LOCATE(LOWER(?),LOWER(alt))>0 ORDER BY uploaded_at DESC,id LIMIT 25 OFFSET " +
      page * 24,
    [q],
  );
}
