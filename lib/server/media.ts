import "server-only";
import { createHash, createHmac } from "node:crypto";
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
    cloud = process.env.MEDIA_CLOUD?.trim(),
    key = process.env.MEDIA_KEY?.trim(),
    secret = process.env.MEDIA_SECRET?.trim();
  if (
    scope === "unknown" ||
    process.env.MEDIA_SCOPE?.trim() !== scope ||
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
    // A compressed source can expand on re-encoding, especially with alpha.
    for (const [edge, quality] of [
      [2000, 86],
      [1600, 80],
      [1000, 78],
      [720, 76],
    ]) {
      const result = await file
        .clone()
        .rotate()
        .resize({
          width: edge,
          height: edge,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality })
        .toBuffer();
      if (result.length <= 3_000_000) return result;
    }
    throw Error();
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
  // Concurrent identical uploads use the same non-guessable provider identifier.
  const hex = createHmac("sha256", cfg.secret).update(digest).digest("hex");
  const id = [
      hex.slice(0, 8),
      hex.slice(8, 12),
      "4" + hex.slice(13, 16),
      "a" + hex.slice(17, 20),
      hex.slice(20, 32),
    ].join("-"),
    publicId = "puaic/" + cfg.scope + "/" + id;
  const [old] = await rows<{ id: string }>(
    db(),
    "SELECT id FROM cms_media WHERE digest=?",
    [digest],
  );
  if (old) return old.id;
  const [usage] = await rows<{ total: number }>(
    db(),
    "SELECT COUNT(*) total FROM cms_media WHERE public_id=CONCAT('puaic/', ?, '/', id) AND uploaded_at>DATE_SUB(UTC_TIMESTAMP(),INTERVAL 1 DAY)",
    [cfg.scope],
  );
  if (usage.total >= 50) throw new Problem("Daily upload limit reached.", 429);
  const params = {
    asset_folder: "puaic/" + cfg.scope,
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
    result.resource_type !== "image" ||
    !/^[a-f0-9]{32}$/i.test(result.asset_id || "") ||
    result.format !== "webp" ||
    !Number.isSafeInteger(result.version) ||
    result.version < 1
  )
    throw Error();
  try {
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
  } catch (error) {
    if ((error as { code?: string }).code !== "ER_DUP_ENTRY") throw error;
    const [saved] = await rows<{ id: string }>(
      db(),
      "SELECT id FROM cms_media WHERE digest=? AND asset_id=?",
      [digest, result.asset_id],
    );
    if (!saved) throw error;
    return saved.id;
  }
  return id;
}
export async function deliver(id: string, width: number, accept: string) {
  const cfg = provider();
  if (!cfg) throw Error();
  const [asset] = await rows<{
    asset_id: string;
    public_id: string;
    asset_version: number;
    digest: string;
  }>(
    db(),
    "SELECT asset_id,public_id,asset_version,digest FROM cms_media WHERE id=?",
    [id],
  );
  if (!asset || ![240, 480, 960, 1600].includes(width)) throw Error();
  const imported =
    asset.digest ===
    createHash("sha256")
      .update("dashboard:" + asset.asset_id)
      .digest("hex");
  if (!imported && asset.public_id !== "puaic/" + cfg.scope + "/" + id)
    throw Error();
  const transform = "c_limit,w_" + width + ",q_auto,f_auto";
  const file = asset.public_id + ".webp";
  const sig = createHash("sha1")
    .update(transform + "/" + file + cfg.secret)
    .digest("base64url")
    .slice(0, 8);
  const prefix = imported ? "upload/" : "authenticated/s--" + sig + "--/";
  const url =
    "https://res.cloudinary.com/" +
    cfg.cloud +
    "/image/" +
    prefix +
    transform +
    "/v" +
    asset.asset_version +
    "/" +
    file.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(url, {
    headers: {
      Accept: accept.includes("image/avif")
        ? "image/avif,image/webp,*/*"
        : accept.includes("image/webp")
          ? "image/webp,*/*"
          : "image/jpeg,image/png",
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  const mime = response.headers.get("content-type") || "";
  if (!response.ok || !/^image\/(webp|avif|png|jpeg)$/.test(mime))
    throw Error();
  return new Response(response.body, {
    headers: {
      "Content-Type": mime,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}
