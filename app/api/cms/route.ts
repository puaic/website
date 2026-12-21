import { invalidatePublic } from "@/lib/server/public-cache";
import { currentAdmin } from "@/lib/server/auth";
import { bodyOf, limit } from "@/lib/server/security";
import { Problem, fail } from "@/lib/server/db";
import { cmsEnabled, change, mutation } from "@/lib/server/cms";
import { revalidatePath } from "next/cache";
export async function POST(req: Request) {
  if (!cmsEnabled()) return new Response(null, { status: 404 });
  try {
    const actor = await currentAdmin();
    if (!actor) throw new Problem("Sign in again.", 401);
    const parsed = mutation.safeParse(await bodyOf(req));
    if (!parsed.success) throw new Problem("Check your request.");
    await limit(req.headers, "cms" + actor.id, 180);
    const result = await change(actor, parsed.data);
    if (
      ["publish", "activate", "withdraw", "trash"].includes(parsed.data.action)
    ) {
      invalidatePublic("content");
      revalidatePath("/", "layout");
    }
    return Response.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return fail(error);
  }
}
