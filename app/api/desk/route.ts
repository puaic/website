import { currentAdmin } from "@/lib/server/auth";
import { bodyOf, limit } from "@/lib/server/security";
import {
  Problem,
  fail,
  verifiedTarget,
  transaction,
  rows,
} from "@/lib/server/db";
import { access, moderate } from "@/lib/server/administration";
import { audit } from "@/lib/server/store";
import { authorize } from "@/lib/server/policy";
import { z } from "zod";
export async function POST(req: Request) {
  try {
    const actor = await currentAdmin();
    if (!actor) throw new Problem("Access denied.", 403);
    const data = await bodyOf(req);
    const { action } = z
      .object({ action: z.enum(["access", "moderate", "attendance"]) })
      .parse(data);
    await verifiedTarget();
    await limit(req.headers, "desk" + actor.id, 150);
    if (action === "access") await access(actor, data);
    else if (action === "moderate") await moderate(actor, data);
    else {
      authorize(actor.role, "review");
      const { reference, slug } = z
        .object({
          reference: z
            .string()
            .trim()
            .toUpperCase()
            .regex(/^[A-F0-9]{24}$/),
          slug: z.string().max(90),
        })
        .parse(data);
      await transaction(async (c) => {
        if (
          !(
            await rows(
              c,
              "SELECT 1 FROM registrations WHERE reference_id=? AND event_slug=? AND status='approved' FOR UPDATE",
              [reference, slug],
            )
          ).length
        )
          throw new Problem("No approved participant with this reference.");
        if (
          (
            await rows(
              c,
              "SELECT 1 FROM cms_attendance WHERE reference_id=? FOR UPDATE",
              [reference],
            )
          ).length
        )
          throw new Problem("Already checked in.", 409);
        await c.execute(
          "INSERT INTO cms_attendance VALUES(?,1,?,UTC_TIMESTAMP(3))",
          [reference, actor.id],
        );
        await audit(c, actor, "checked-in", reference);
      });
    }
    return Response.json(
      { ok: true },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    return fail(
      e instanceof z.ZodError ? new Problem("Check the form fields.") : e,
    );
  }
}
