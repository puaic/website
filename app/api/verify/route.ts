import { auth } from "@/lib/server/auth";
import { db, fail, Problem, verifiedTarget } from "@/lib/server/db";
import { bodyOf, configured, limit } from "@/lib/server/security";
import { checkMember } from "@/lib/server/members";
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
    let email: string | undefined;
    if (input.data.self) {
      const session = await auth();
      if (
        !(session as { university?: boolean } | null)?.university ||
        !session?.user?.email
      )
        throw new Problem("Sign in with a verified university account.", 403);
      email = session.user.email.toLowerCase();
      await limit(req.headers, "self" + email, 8);
    }
    const member = await checkMember(db(), input.data.value, email);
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
