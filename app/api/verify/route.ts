import { db, fail, Problem, verifiedTarget } from "@/lib/server/db";
import { bodyOf, configured, limit } from "@/lib/server/security";
import { checkMember, studentPublicDetails } from "@/lib/server/members";
import { z } from "zod";
export async function POST(req: Request) {
  if (!configured() || process.env.CMS_ENABLED !== "1")
    return new Response(null, { status: 404 });
  try {
    const input = z
      .object({ value: z.string().max(64), self: z.boolean() })
      .safeParse(await bodyOf(req));
    if (!input.success) throw new Problem("Invalid request.");
    await verifiedTarget();
    await limit(req.headers, "verify", 20);
    if (input.data.self) {
      await limit(req.headers, "student-check", 8);
      const member = await studentPublicDetails(db(), input.data.value);
      return Response.json(
        { verified: !!member, member },
        { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } },
      );
    }
    const member = await checkMember(db(), input.data.value);
    return Response.json(
      { member },
      {
        headers: {
          "Cache-Control": "private, no-store",
          "X-Robots-Tag": "noindex",
        },
      },
    );
  } catch (e) {
    return fail(e);
  }
}
