import { currentAdmin } from "@/lib/server/auth";
import { fail, Problem, verifiedTarget } from "@/lib/server/db";
import { sameOrigin, limit } from "@/lib/server/security";
import { upload } from "@/lib/server/media";
import { authorize } from "@/lib/server/policy";
export async function POST(req: Request) {
  try {
    sameOrigin(req.headers);
    await verifiedTarget();
    const actor = await currentAdmin();
    if (!actor) throw new Problem("Access denied.", 403);
    authorize(actor.role, "edit");
    await limit(req.headers, "images" + actor.id, 12);
    const alt = decodeURIComponent(
      req.headers.get("x-image-description") || "",
    ).trim();
    if (!alt || alt.length > 240) throw new Problem("Describe this image.");
    if (
      !req.body ||
      !/^image\/(png|jpeg|webp)$/.test(req.headers.get("content-type") || "")
    )
      throw new Problem("Unsupported image.");
    const reader = req.body.getReader(),
      chunks: Uint8Array[] = [];
    let n = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      n += value.length;
      if (n > 3000000) {
        await reader.cancel();
        throw new Problem("Maximum 3 MB.", 413);
      }
      chunks.push(value);
    }
    const id = await upload(actor, Buffer.concat(chunks), alt);
    return Response.json({ id });
  } catch (e) {
    return fail(e);
  }
}
