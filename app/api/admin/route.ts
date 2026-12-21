import { invalidatePublic } from "@/lib/server/public-cache";
import { z } from "zod";
import { currentAdmin } from "@/lib/server/auth";
import { bodyOf, configured, limit, requireFresh } from "@/lib/server/security";
import { fail, Problem } from "@/lib/server/db";
import { slugSchema } from "@/lib/server/policy";
import { decide, participants, saveEvent } from "@/lib/server/store";
import { spreadsheet } from "@/lib/server/export";
const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), event: z.unknown() }),
  z.object({
    action: z.literal("decide"),
    slug: slugSchema,
    reference: z.string().regex(/^[0-9A-F]{24}$/),
    status: z.enum(["approved", "rejected"]),
  }),
  z.object({
    action: z.literal("list"),
    slug: slugSchema,
    filter: z.enum(["", "approved", "rejected", "pending"]),
    query: z.string().trim().max(120),
    page: z.number().int().min(0).max(10000),
    format: z.enum(["csv", "xlsx"]).optional(),
  }),
]);
export async function POST(req: Request) {
  if (!configured()) return new Response(null, { status: 404 });
  try {
    const actor = await currentAdmin();
    if (!actor) throw new Problem("Sign in again to continue.", 401);
    const input = command.safeParse(await bodyOf(req));
    if (!input.success) throw new Problem("Invalid request.");
    const a = input.data;
    await limit(req.headers, "admin" + actor.id, 300);
    const headers = {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    };
    if (a.action === "save") {
      const slug = await saveEvent(actor, a.event);
      invalidatePublic("events");
      return Response.json({ slug }, { headers });
    }
    if (a.action === "decide") {
      await decide(actor, a.slug, a.reference, a.status);
      invalidatePublic("events");
      return Response.json({ ok: true }, { headers });
    }
    if (a.format) requireFresh(actor);
    if (a.format) await limit(req.headers, "export" + actor.id, 15);
    const result = await participants(
      actor,
      a.slug,
      a.filter,
      a.query,
      a.page,
      a.format,
    );
    if (!a.format) return Response.json(result, { headers });
    return new Response(await spreadsheet(result.records, a.format), {
      headers: {
        ...headers,
        "Content-Type":
          a.format === "csv"
            ? "text/csv; charset=utf-8"
            : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition":
          'attachment; filename="' +
          a.slug +
          "-" +
          (a.page + 1) +
          "." +
          a.format +
          '"',
        "X-Has-More": String(result.more),
      },
    });
  } catch (e) {
    return fail(e);
  }
}
