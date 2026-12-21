import { publicEvents } from "@/lib/public-event";
import { published } from "@/lib/server/cms";
import { currentAdmin } from "@/lib/server/auth";
import { verifiedTarget, rows, db } from "@/lib/server/db";
import { deliver } from "@/lib/server/media";
import { references } from "@/lib/cms";
export async function GET(
  _: Request,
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
        "SELECT 1 FROM event_options o JOIN events e ON e.slug=o.event_slug WHERE e.stage='published' AND JSON_UNQUOTE(JSON_EXTRACT(o.settings,'$.poster'))=? LIMIT 1",
        ["/api/media/" + id],
      )
    ).length;
    const sources = site.items.filter(i=>references(i.data).includes("/api/media/"+id));
    const shared = sources.some(i=>i.kind!=="event") ||
      (sources.length>0 && (await publicEvents()).some(event=>sources.some(i=>i.data.slug===event.slug)));
    if (
      site.items.some((i) => i.kind === "settings" && i.data.maintenance) ||
      (!poster && !shared)
    ) {
      const actor = await currentAdmin();
      if (!actor || actor.role === "reviewer") throw Error();
    }
    return await deliver(id);
  } catch {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
}
