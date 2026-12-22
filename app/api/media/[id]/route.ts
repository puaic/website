import { events } from "@/lib/events";
import { published } from "@/lib/server/cms";
import { currentAdmin } from "@/lib/server/auth";
import { verifiedTarget, rows, db } from "@/lib/server/db";
import { deliver } from "@/lib/server/media";
import { references } from "@/lib/cms";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    if (!/^[a-f0-9-]{36}$/.test(id)) throw Error();
    await verifiedTarget();
    const site = await published();
    if (site.offline) throw Error();
    const poster = (
      await rows(
        db(),
        "SELECT 1 FROM event_options o JOIN events e ON e.slug=o.event_slug WHERE e.stage <> 'draft' AND COALESCE(JSON_UNQUOTE(JSON_EXTRACT(o.settings,'$.removed')),'false') <> 'true' AND JSON_UNQUOTE(JSON_EXTRACT(o.settings,'$.poster'))=? LIMIT 1",
        ["/api/media/" + id],
      )
    ).length;
    // Media access is an authorization decision. Never use a cached calendar.
    const sources = site.items.filter((i) =>
      references(i.data).includes("/api/media/" + id),
    );
    const shared =
      sources.some(
        (i) =>
          i.kind !== "event" ||
          events.some((e) => e.published && e.slug === i.data.slug),
      ) ||
      (sources.length > 0 &&
        (
          await rows(
            db(),
            "SELECT 1 FROM events e LEFT JOIN event_options o ON e.slug=o.event_slug WHERE e.stage <> 'draft' AND COALESCE(JSON_UNQUOTE(JSON_EXTRACT(o.settings,'$.removed')),'false') <> 'true' AND e.slug IN (" +
              sources.map(() => "?").join(",") +
              ") LIMIT 1",
            sources.map((i) => i.data.slug),
          )
        ).length > 0);
    if (
      site.items.some((i) => i.kind === "settings" && i.data.maintenance) ||
      (!poster && !shared)
    ) {
      const actor = await currentAdmin();
      if (!actor || actor.role === "reviewer") throw Error();
    }
    return await deliver(
      id,
      Number(new URL(request.url).searchParams.get("w") || 1600),
      request.headers.get("accept") || "",
    );
  } catch {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
}
