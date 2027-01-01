import { currentAdmin } from "@/lib/server/auth";
import { fail, Problem } from "@/lib/server/db";
import { bodyOf, limit } from "@/lib/server/security";
import { manage } from "@/lib/server/members";
import { exportGrid } from "@/lib/server/export";
import QRCode from "qrcode";

export async function POST(req: Request) {
  try {
    const actor = await currentAdmin();
    if (actor?.role !== "owner") throw new Problem("Access denied.", 403);
    const data = (await bodyOf(req, 512000)) as { format?: unknown; action?: unknown };
    await limit(req.headers, "members" + actor.id, 120);
    if (
      data?.format ||
      ["import", "importSimple"].includes(String(data?.action)) ||
      data?.action === "card"
    )
      await limit(req.headers, "memberFiles" + actor.id, 25);
    const result = await manage(actor, data);
    const headers = {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    };
    if (result.format)
      return new Response(await exportGrid(result.grid, result.format), {
        headers: {
          ...headers,
          "Content-Disposition":
            'attachment; filename="' + (data.action === "exportApprovedApplications" ? "approved-membership-applications." : "roster.") + result.format + '"',
          "Content-Type":
            result.format === "csv"
              ? "text/csv; charset=utf-8"
              : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
      });
    if (result.card)
      return Response.json(
        {
          ...result,
          qr: await QRCode.toDataURL(result.card.url, {
            width: 320,
            margin: 4,
          }),
        },
        { headers },
      );
    return Response.json(result, { headers });
  } catch (e) {
    return fail(
      (e as { errno?: number }).errno === 1062
        ? new Problem("Email or student ID already assigned.", 409)
        : e,
    );
  }
}
