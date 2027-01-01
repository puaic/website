import { z } from "zod";
import { randomUUID } from "node:crypto";
import { configured, bodyOf, limit } from "@/lib/server/security";
import { Problem, fail, transaction } from "@/lib/server/db";
import { entry, revision, cmsEnabled } from "@/lib/server/cms";
import { keySchema } from "@/lib/server/cms-schema";
import { visible } from "@/lib/cms";
import { phoneNumber, student } from "@/lib/members";
const line = z.string().trim().min(1).max(160);
const input = z.object({
  name: line,
  email: z.email().max(254).toLowerCase().optional(),
  student_id: student.optional(),
  phone: phoneNumber.optional(),
  public_consent: z.boolean().optional(),
  subject: line.optional(),
  message: z.string().trim().max(4000).default(""),
  consent: z.literal(true),
  campaign: keySchema.optional(),
  answers: z.array(z.string().trim().min(1).max(500)).max(10),
  questions: z.string().max(8000),
  website: z.literal(""),
});
export async function POST(req: Request) {
  if (!configured() || !cmsEnabled())
    return new Response(null, { status: 404 });
  try {
    const check = input.safeParse(await bodyOf(req));
    if (!check.success)
      throw new Problem("Check the fields and privacy consent.");
    const a = check.data;
    if (
      a.campaign ? !a.student_id || !a.phone : !a.email || a.message.length < 3
    )
      throw new Problem("Check the required fields and privacy consent.");
    await limit(req.headers, "inbox", 8);
    await transaction(async (c) => {
      const id = randomUUID();
      let v: number | null = null,
        subject = a.subject,
        msg = a.message;
      if (a.campaign) {
        const doc = await entry(a.campaign, c, true);
        if (!doc?.live || doc.kind !== "campaign" || doc.deleted)
          throw new Problem("Applications closed.", 409);
        v = doc.live;
        const d = (await revision(doc.id, v, c)).data;
        if (!visible(d) || a.questions !== (d.questions || ""))
          throw new Problem(
            "Campaign changed or closed. Reload the page.",
            409,
          );
        const labels = d.questions?.split("\n").filter(Boolean) || [];
        if (a.answers.length !== labels.length)
          throw new Problem("Answer every question.");
        subject = d.title.slice(0, 160);
        msg += labels.map((q, i) => "\n" + q + " · " + a.answers[i]).join("");
      }
      if (!subject) throw new Problem("Add a subject.");
      await c.execute(
        "INSERT INTO cms_inbox(id,kind,campaign,form_revision,email,full_name,subject,message,notes,created_at,student_id,phone,public_consent) VALUES(?,?,?,?,?,?,?,?,'',UTC_TIMESTAMP(3),?,?,?)",
        [
          id,
          a.campaign ? "membership" : "contact",
          a.campaign || null,
          v,
          a.campaign ? null : a.email!,
          a.name,
          subject,
          msg,
          a.campaign ? a.student_id! : null,
          a.campaign ? a.phone! : null,
          a.campaign && a.public_consent ? 1 : 0,
        ],
      );
    });
    return Response.json(
      { received: true },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return fail(
      (e as { errno?: number }).errno === 1062
        ? new Problem("An application already exists for this campaign.", 409)
        : e,
    );
  }
}
