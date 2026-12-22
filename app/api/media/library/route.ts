import { currentAdmin } from "@/lib/server/auth";
import { Problem, fail, verifiedTarget } from "@/lib/server/db";
import { bodyOf, limit } from "@/lib/server/security";
import { authorize } from "@/lib/server/policy";
import { mediaPage, syncPage } from "@/lib/server/media-sync";
import { z } from "zod";
const headers = { "Cache-Control": "private, no-store" };
async function editor() {
  const actor = await currentAdmin();
  if (!actor) throw new Problem("Sign in again.", 401);
  authorize(actor.role, "edit");
  await verifiedTarget();
  return actor;
}
export async function GET(req: Request) {
  try {
    const actor = await editor();
    await limit(req.headers, "library" + actor.id, 120);
    const params = new URL(req.url).searchParams;
    const page = Math.max(
      0,
      Math.min(10000, parseInt(params.get("page") || "0", 10) || 0),
    );
    const items = await mediaPage((params.get("q") || "").slice(0, 100), page);
    return Response.json(
      {
        items: items
          .slice(0, 24)
          .map((i) => ({ ...i, id: "/api/media/" + i.id })),
        more: items.length > 24,
      },
      { headers },
    );
  } catch (e) {
    return fail(e);
  }
}
export async function POST(req: Request) {
  try {
    const actor = await editor();
    const input = z
      .object({ cursor: z.string().max(2048).optional() })
      .strict()
      .safeParse(await bodyOf(req));
    if (!input.success) throw new Problem("Invalid page.");
    await limit(req.headers, "media-sync", 12);
    return Response.json(await syncPage(actor, input.data.cursor), { headers });
  } catch (e) {
    return fail(e);
  }
}
