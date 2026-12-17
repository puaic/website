import "server-only";
import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";
import {
  environment,
  verifiedTarget,
  db,
  rows,
  transaction,
  Problem,
} from "./db";
import { authorize } from "./policy";
import type { Actor } from "./security";
import { audit } from "./store";
export function provider() {
  const scope = environment(),
    cloud = process.env.MEDIA_CLOUD,
    key = process.env.MEDIA_KEY,
    secret = process.env.MEDIA_SECRET;
  if (
    scope === "unknown" ||
    process.env.MEDIA_SCOPE !== scope ||
    !cloud ||
    !key ||
    !secret ||
    !/^[a-z0-9_-]{3,64}$/.test(cloud) ||
    (scope === "production") !== (cloud === "jn5vu2qo")
  )
    return;
  return { cloud, key, secret, scope };
}
export async function cleanImage(input: Buffer) {
  if (!input.length || input.length > 3000000)
    throw new Problem("Use an image under 3 MB.");
  try {
    const file = sharp(input, {
      limitInputPixels: 16000000,
      failOn: "warning",
    });
    const meta = await file.metadata();
    if (
      !["jpeg", "png", "webp"].includes(meta.format) ||
      (meta.pages || 1) !== 1
    )
      throw Error();
    return await file
      .rotate()
      .resize({
        width: 2000,
        height: 2000,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 86 })
      .toBuffer();
  } catch {
    throw new Problem(
      "Choose a valid still JPEG, PNG or WebP under 16 megapixels.",
    );
  }
}
export async function upload(actor: Actor, input: Buffer, alt: string) {
  authorize(actor.role, "edit");
  await verifiedTarget();
  const cfg = provider();
  if (!cfg) throw new Problem("Uploads disabled for this environment.", 503);
  const bytes = await cleanImage(input);
  const digest = createHash("sha256").update(bytes).digest("hex");
  const id = randomUUID(),
    publicId = "puaic/" + cfg.scope + "/" + id;
  const [old] = await rows<{ id: string }>(
    db(),
    "SELECT id FROM cms_media WHERE digest=?",
    [digest],
  );
  if (old) return old.id;
  const [usage] = await rows<{ total: number }>(
    db(),
    "SELECT COUNT(*) total FROM cms_media WHERE uploaded_at>DATE_SUB(UTC_TIMESTAMP(),INTERVAL 1 DAY)",
  );
  if (usage.total >= 50) throw new Problem("Daily upload limit reached.", 429);
  const params = {
    overwrite: "false",
    public_id: publicId,
    timestamp: String(Math.floor(Date.now() / 1000)),
    type: "authenticated",
  };
  const signature = createHash("sha256")
    .update(
      new URLSearchParams(params).toString().replaceAll("%2F", "/") +
        cfg.secret,
    )
    .digest("hex");
  const form = new FormData();
  for (const [k, v] of Object.entries({
    ...params,
    signature,
    api_key: cfg.key,
  }))
    form.set(k, v);
  form.set(
    "file",
    new Blob([new Uint8Array(bytes)], { type: "image/webp" }),
    "image.webp",
  );
  const response = await fetch(
    "https://api.cloudinary.com/v1_1/" + cfg.cloud + "/image/upload",
    {
      method: "POST",
      body: form,
      redirect: "error",
      signal: AbortSignal.timeout(18000),
    },
  );
  if (!response.ok) throw new Problem("Media upload failed.", 503);
  const result = await response.json();
  if (
    result.public_id !== publicId ||
    result.type !== "authenticated" ||
    !result.asset_id ||
    result.format !== "webp" ||
    !Number.isSafeInteger(result.version)
  )
    throw Error();
  await transaction(async (c) => {
    await c.execute(
      "INSERT INTO cms_media VALUES(?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3))",
      [
        id,
        result.asset_id,
        publicId,
        result.version,
        digest,
        bytes.length,
        alt,
        actor.id,
      ],
    );
    await audit(c, actor, "media.upload", id);
  });
  return id;
}
export async function deliver(id: string) {
  const cfg = provider();
  if (!cfg) throw Error();
  const [asset] = await rows<{ public_id: string; asset_version: number }>(
    db(),
    "SELECT public_id,asset_version FROM cms_media WHERE id=?",
    [id],
  );
  if (asset?.public_id !== "puaic/" + cfg.scope + "/" + id) throw Error();
  const path = asset.public_id + ".webp";
  const sig = createHash("sha1")
    .update(path + cfg.secret)
    .digest("base64url")
    .slice(0, 8);
  const response = await fetch(
    "https://res.cloudinary.com/" +
      cfg.cloud +
      "/image/authenticated/s--" +
      sig +
      "--/v" +
      asset.asset_version +
      "/" +
      path,
    { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000) },
  );
  if (!response.ok || response.headers.get("content-type") !== "image/webp")
    throw Error();
  return new Response(response.body, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}
